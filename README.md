# The Quiet Room

A quiet place for first responders after hard calls: breathe, set it down, ground yourself, and reach real people. Works fully offline once installed.

## Put it online (any static host)
Upload every file in this folder, keeping the `icons/` folder, to any HTTPS static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages, S3). No build step, no server code.

## Install on a phone or computer
- **Android / Chrome / Edge:** open the site and tap **Install** in the top bar, or "Install app" in the browser menu.
- **iPhone / iPad:** open it in Safari, tap Share, then **Add to Home Screen**.
- **Windows / Mac (Chrome or Edge):** click the install icon in the address bar.

After the first visit, everything is stored on the device and the app opens with no signal.

## Try it locally
`python -m http.server 8080` in this folder, then open http://localhost:8080

## Privacy
No accounts, no tracking, no network calls. "Set it down" text is never saved. Only your chosen scene, breathing pattern and minutes breathed today are kept, in this browser only.

## Updating
Change a file, then bump `VERSION` in `sw.js` so installed copies pick up the update.
