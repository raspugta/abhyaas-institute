# Abhyaas Institute of Learning: website (goodwill build by Automixa)

Static one-page site (HTML/CSS/JS, GSAP + Lenis + Three.js from jsDelivr), built on the same system as the
Automixa site and recoloured in the Abhyaas brand (sky #009FE2, blue #125AA4, navy #0B1F3F, star yellow #FFD23F).

## Edit
- WhatsApp number: `main.js` → `CONFIG.whatsapp` (digits with country code). Currently `916283894841`.
  Every `data-wa="…"` link (class buttons, footer, floating button) and the demo form use it.
- Copy: all in `index.html`. Phone numbers, address and Instagram links are plain text/links there too.
- Preview locally: `python3 -m http.server 4317 --directory clients/abhyaas-institute/website`.

## Where the content came from
- Instagram @abhyaasinstitute: bio (XI–XII Commerce Specialist, Accountancy | Economics | BST, Concept Clarity •
  Mentorship • Proven Results, Online + Offline), pinned posters (Building Strong Foundation, Admissions open with
  4 subjects + free demo class, Our Mentors), BST "Controlling" carousel, reel links.
- Google Maps listing: address (SCF-1, Market, opp. Manav Public School, Anand Avenue, Amritsar 143001),
  5.0 rating from 111 reviews, map pin. The listing has no website yet: add this one once it's live.
- `~/Documents/Abhyaas`: logo, founder photos, batch photos, reel covers and copy from the reels we made for them.

## Assets
- `assets/batch/` batch photos, `assets/team/` founders, `assets/reels/` reel covers (9:16), `assets/og.jpg` share image.

## Deploy
Any static host works (GitHub Pages, Netlify, Cloudflare Pages). `.nojekyll` is included for GitHub Pages.
