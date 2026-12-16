# Mobile development

The first client is the touch-friendly web app. Its manifest, scalable icon and standalone display settings are in web. The manifest does not install a native app. Browser support varies. This local build keeps the server on the same computer. A phone cannot reach a laptop through the phone’s own loopback address.

To preview the mobile layout on the desktop, run the app using the main README, open Chrome or Chromium and press Ctrl+Shift+I (Command+Option+I on Mac). Toggle the phone and tablet icon. Select a 390 by 844 viewport and reload. The automated test suite also covers a 768 by 1024 tablet viewport. Test actual iOS and Android devices before claiming support.

The browser needs the local server. We do not cache authenticated pages or member data in a service worker. For a future native client, reuse the pure JavaScript planner, meal calculator and progress aggregations. The current cookie and same-origin API contract is deliberately browser-only. Before any remote use, design authenticated HTTPS sessions for the client, platform credential storage, revocation, conflict resolution and private data deletion. Retain the server access checks. Avoid embedding secrets, paid SDKs or a public server address in this project. No store registration or submission is configured.
