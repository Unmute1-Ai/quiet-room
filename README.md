# The Quiet Room

A quiet place for first responders after hard calls: breathe, set it down, ground yourself, and reach real people. Works fully offline once installed.

## Visual walkthrough

![Breathe room, the first screen, in the Dusk scene](docs/walkthrough/01-breathe.jpg)

The first screen: the Breathe room over the Dusk footage, with the place picker (Dusk, Ocean, Forest, sound) at the top and the room dock at the bottom.

![Breathing in progress in the Ocean scene with the Long exhale pattern](docs/walkthrough/02-breathing.jpg)

Breathing in progress: Ocean scene, Long exhale pattern, the orb swelling on "Breathe in" while the ring fills and the seconds count down.

![Set it down room with a thought typed in, Forest scene](docs/walkthrough/03-set-it-down.jpg)

Set it down: write what is sitting with you (sample text typed for this walkthrough). Nothing is saved.

![Set it down after tapping Let it go](docs/walkthrough/04-let-it-go.png)

After tapping Let it go, the words drift away and the room says "It's gone. You don't have to hold it right now."

![Ground room showing "4 things you can touch"](docs/walkthrough/05-ground.jpg)

Ground: the 5-4-3-2-1 exercise, here on step two ("4 things you can touch"), with Back and Next.

![Talk room showing that U1Voice is not switched on](docs/walkthrough/06-talk.jpg)

Talk: tapping Start talking with no talk server configured shows "U1Voice isn't switched on here yet". Live voice needs `talk-server/` and an OpenAI key, which were not used for these screenshots.

![People room with 988, Safe Call Now and agency peer support](docs/walkthrough/07-people.png)

People: 988, Safe Call Now and your agency's peer team or EAP, plus the 911 reminder and "Why this room exists".

![Breathe room on a phone-sized screen in the Ocean scene](docs/walkthrough/08-mobile-breathe.png)

On a phone (390x844): the same Breathe room, with the picker and dock sized for touch.

Captured 2026-12-28 from a local copy served with `python -m http.server 5200`, driven by headless Microsoft Edge (Playwright) at 1280x800 and 390x844, with the real background footage playing.

## Put it online (any static host)
Upload every file in this folder, keeping the `icons/` folder, to any HTTPS static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages, S3). No build step.

## Talk room (live voice)
The Talk room is a live voice conversation with U1Voice (OpenAI Realtime). It needs the small server in `talk-server/`, which keeps the OpenAI key off the page. See `talk-server/README.md`. Until its URL is set in `index.html`, the Talk room says voice isn't on yet and everything else works as before.

## Install on a phone or computer
- **Android / Chrome / Edge:** open the site and tap **Install** in the top bar, or "Install app" in the browser menu.
- **iPhone / iPad:** open it in Safari, tap Share, then **Add to Home Screen**.
- **Windows / Mac (Chrome or Edge):** click the install icon in the address bar.

After the first visit, everything is stored on the device and the app opens with no signal.

## Try it locally
`python -m http.server 8080` in this folder, then open http://localhost:8080

## Privacy
No accounts, no tracking. Breathe, Set it down, Ground and People make no network calls. "Set it down" text is never saved. The Talk room, only when you tap Start talking, sends your voice and typed words to OpenAI to make replies; nothing is recorded or kept by the app. Only your chosen scene, breathing pattern and minutes breathed today are kept, in this browser only.

## Updating
Change a file, then bump `VERSION` in `sw.js` so installed copies pick up the update.

## Background footage
Real looping video for each place, from Pexels (free to use under the Pexels License, no attribution required; credited here anyway):
- Dusk: "Serene Sunset Over Forested Hills" by Major &Wang — https://www.pexels.com/video/39640318/
- Ocean: "Serene Ocean Waves at Dusk" by Kelly — https://www.pexels.com/video/38045813/
- Forest: "Misty Pine Forest in Tranquil Morning Fog" by Julien Goettelmann — https://www.pexels.com/video/32313069/

They're cut to seamless 720p loops in `media/` (about 3.7 MB together). They stream when online and aren't stored for offline use; offline, with Data Saver, or if a video can't play, the drawn landscapes show instead. With reduced motion, a still photo of the place is shown.
