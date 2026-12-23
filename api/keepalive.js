// Runs once a day (see vercel.json) so the free Supabase database never counts as idle and pauses.
// Calls public.keepalive(), a tiny database function that only returns the database's clock.
// Uses only the public key; signed-out callers still can't read any table.
module.exports = async function handler(req, res) {
  const url = "https://kjwwrvuttizooownqyix.supabase.co/rest/v1/rpc/keepalive";
  const key = "sb_publishable_3pDMzKXzxSY61zZjfnt6EQ_42g-frJL";
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: "{}",
    });
    const dbTime = r.ok ? await r.json() : null;
    if (!r.ok) console.error("keepalive: database refused the check-in", r.status, await r.text());
    // A failed check-in returns 500 so it shows up as an error in Vercel's logs.
    res.status(r.ok ? 200 : 500).json({ ok: r.ok, status: r.status, dbTime, at: new Date().toISOString() });
  } catch (e) {
    console.error("keepalive: could not reach the database", e);
    res.status(500).json({ ok: false, error: String(e) });
  }
}
