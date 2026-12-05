# Signature Invoice App

Personal invoicing app for Signature Bespoke Decorating. Private use only.

## Releasing an update
- Change `APP_VERSION` (and the one-line `APP_NOTE`) near the "updates" section of `index.html` whenever a change goes live. Anyone with the app open sees "A new version of the app is ready" within about 5 minutes, or as soon as they come back to the app.
- The app works offline: `sw.js` keeps the app, fonts and libraries on the device; your books are copied to the device (IndexedDB) after each load and save; changes made with no signal wait in an outbox and are sent in order when the signal returns. Receipt photo and logo uploads still need a connection.
