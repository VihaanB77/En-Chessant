# En Chessant — Fully Offline PWA

This version is designed to run without an internet connection after its
first successful online installation.

## What's offline

- Chess game and bot logic
- Chessboard UI
- jQuery / chess.js / chessboard.js libraries
- App icon
- PWA manifest
- Service worker
- Player profile and game data stored in browser localStorage
- Uploaded profile/background images stored locally in the browser

Google Fonts were removed so the app does not depend on Google's font servers.

## IMPORTANT: first installation

A browser needs internet access ONCE to install the PWA and download/cache
the three JavaScript libraries and chessboard CSS used by the original site.

After the service worker finishes installing, the app can be opened and used
with Wi-Fi/mobile data completely disabled.

## Deployment

Upload the files while preserving this structure:

chess.html
manifest.json
sw.js
icons/
  favicon-32.png
  apple-touch-icon.png
  icon-192.png
  icon-512.png

Serve the site over HTTPS (or localhost). Then open it once online and install
the PWA using the browser's Install App / Add to Home Screen option.

## Updating

If you change the app later, increment CACHE_NAME in sw.js (for example v3)
so browsers replace the old cached version.
