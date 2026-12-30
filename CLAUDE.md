# slashglow.com: notes for Claude

The public website for /Glow: LED Light Studio (the app lives in zburnsdrake/Glow-Smart-Controller; read its CLAUDE.md
for the product, decisions and current state). Static HTML on GitHub Pages, custom domain slashglow.com (`CNAME`,
DNS at GoDaddy). Every push to `main` is live within a minute or two, so work on a branch when a change isn't ready.

## Map
- Pages: index (short, three doors to the place pages), cars, media-center, holiday, community, plan, open, testing, privacy, 404 (`builds/` for build stories, see below), and
  capture (controller capture helper, `noindex`, not in the nav or sitemap; the app links to it for untested
  controllers with `?name=<model>&kind=car|rgb|pixel|string`; script `assets/capture.js`, stores only in the browser).
  `assets/pages.css` styles the home sections, media-center and holiday; `wall.js` and `tree.js` draw their scenes (tree.js copies
  the app's eight `STRING_PATTERNS`: keep them in step). All menus list the same five pages.
  Every button links straight to Google Play (`com.orxstrategy.glow`, tagged by page, see Rules); there is no Android sign-up any more.
  The beta offers (half off for people who had /Glow before launch) live in the app only; never put them on the site.
  Scripts in `assets/` (`site.js` sign-ups, `planner.js` website planner chat, `community.js` gallery, `testing.js`).
- **Launched Dec 29, 2026, 10:41 PM.** The site has its launch wording (prices, 15-minute trial, Play link and free offer in the JSON-LD). No beta wording from here on.
- **`which-app.html`** looks a light up by its Bluetooth name (`assets/which-app.js`, nothing typed leaves the browser). It is the one page that names stock apps of untested families, marked as such (Zach, Dec 29).
  `node scripts/check-names.mjs` checks it against the app's `guessModel` and `TESTED_MODELS`: run it when either changes.
- **Who makes /Glow** (`#maker` on the home page, Dec 29): Zach's own voice, first name only, no town, no kids. What happened: the car kit's app changed the pixel count by itself after months of no trouble, and didn't always send the corrected number. Say "make", not "coded". Say what the person gets ("/Glow keeps your settings the way you left them"), not how or when it's sent; on the LED LAMP page, that the count "changed without us touching it", not that the app did it. The vision in one line: an app that disappears, until all you notice is your own glow in the room. ORX Design stays a small footer credit; /Glow isn't nested under a studio (Zach, Dec 29).
- **Home page photo and clip** (Dec 29): the TV wall leads, not the car. `assets/clips/wall-music.mp4` is our wall following a song (Dec 24): silent, plays on a tap, no spot flashes more than twice a second. Measure any new clip before it goes up, keep it under 3 a second, and never autoplay one.
- **How we stand out (Zach, Dec 29: "actively differentiating ourselves without coming across reactionary"):** say what /Glow does and shows on real lights; never name or answer another indie app.
- **Guides** (live Dec 29): `led-strip-problems.html` (what a strip's fault means), `music-lights.html` (lights that follow any speaker), `aurelux.html` (IOTBT strings), and since Dec 30 `rgb-vs-rgbic.html` (which kind of strip you have). `music-lights-privacy.html` (do lights record you) waits on the `new-guides` branch until /Glow has passed its own five checks on Zach’s phone. Only from things that happened on Zach's own lights; a few good ones, not many
  thin ones. Linked from the home page's "Will it work" section, which-app and holiday.
- **Flashing lights is a real difference (Zach, Dec 29):** /Glow limits its own looks to 3 flashes a second from the start; others only warn. Say what it does, never "safe" or anything medical, and always that controllers' own effects can only be dimmed.
- **Stock app pages** (`lotus-lantern.html` first, Dec 26; `led-hue.html`, `banlanx.html`, `led-lamp.html` Dec 29; keep the cost answer the same on all four): one per stock app whose controller family is Tested. Real troubleshooting first, /Glow second;
  say what it can’t do; mark untested names as such; "not affiliated" in the questions. Not in the menu: linked from the lists that name the app.
- `catalog.json` and `planner.json` are copies from the **private** repo zburnsdrake/slashglow-planner (which also
  holds the planner rules and the Cloudflare Worker for `/session`, `/chat`, `/ai`). Edit them there, run its
  `scripts/sync.sh ../slashglow-site ../glow-lights`, then `node test/test.mjs` there. Never put planner rules here.
- `scripts/build-testing.mjs` writes the tested-gear list into testing.html as plain HTML (sync.sh runs it).

## Rules
- Brand: `BRAND.md`. Above all: **Inter is the only typeface. Never use Space Grotesk** (headings, logo, mockups,
  images, the app). "/Glow" in text; "/Glow: LED Light Studio" for the app name.
- Copy is brand-neutral and honest: don't fake unbuilt features; name a controller family's stock app (e.g. SP110E /
  LED Hue) only once that family is Tested; "replace X app" pages wait until it is.
- Photos: no kids on camera, no TV screen content we don't own, no speaker/TV brand marks, no AI enhancement.
- Analytics (any script that could read the link) never on open.html. **Play links are tagged by page (Zach and the Review Team, Dec 30):** `node scripts/tag-play-links.mjs` writes them (run it after adding a page or a button, `--check` to verify).
  A tag names a page, never a person: the same for everyone, no ids, and the app never reads it (don’t add the Install Referrer library). capture.html and the JSON-LD stay untagged. open.html (every shared plan, and every look opened from the gallery or a friend) says only `shared-plan` or `shared-look`, never what’s in the link, and keeps no visitor counter; without /Glow installed, “Open in /Glow” goes to the same tagged Play link (`store` in planlink.js). privacy.html says all this.
  Read them in Play Console → Grow users → Store performance → Listing conversion analysis (traffic source: ads and referrals; UTM source = kind of page, UTM campaign = page). Small numbers show as “Other”.
- Only the iPhone list still posts to a Google Form (`GLOW_SITE` in `assets/site.js`), with a hidden box and a 3-second rule against bots: up to
  Dec 24 every one of the 27 sign-ups was a bot. Never email that sheet without reading it first. Form questions come from
  `scripts/signup_fields.py`. Bump the `?v=` on `assets/site.js` links when it changes.
- Google accounts: ORX-owned accounts (sign-up forms and their Apps Script project, the sign-ups sheet, Play
  Console, Cloudflare, Search Console) only in Zach's **ORX Chrome profile**; check the signed-in account first. In
  Apps Script, confirm the function dropdown shows the function you mean before pressing Run.
- `.well-known/assetlinks.json` lets slashglow.com/open links open /Glow directly. It needs **all three** Play signing keys (Play Console → Protected with Play →
  Play app signing): the original one (E5:E9…, the one in Google's snippet there) and the quantum-ready pair (FB:4B…, B8:D0…). Until Dec 27 the first was missing, and
  Zach's and Autumn's phones both showed “0 verified links”, while Play Console's Deep links page said all was well.
- Never commit secrets (`.dev.vars`, keys); Worker secrets are set in Cloudflare by Zach.
- Git author here (public repo): `Zachary Drake <355550010+zburnsdrake@users.noreply.github.com>`.

## Community shares and builds
- Share files sent to community@slashglow.com: `node scripts/check-share.mjs <files>` (needs ../glow-lights) never
  runs anything from a file; it rebuilds each item through the app's import rules and writes cleaned copies to
  `checked/`. Only cleaned copies go on the site; never commit `checked/` or the originals. Publish with
  `node scripts/publish-share.mjs checked/<file>.json [--credit "Name"]` (credit only when the person asked);
  takedown `--remove <id>`. Shares may carry `gear` (zone count, controller models, an untested controller's family
  code; never names); an `other` controller in the report goes on the testing queue.
- Build stories ("We'd love to hear about your build!" on community.html) arrive by email with three yes/no answers:
  OK to post, credit as, OK to use the lessons for the planner. Post only with a yes, strip location data from
  photos, crop out faces and anything private, and turn lessons into planner rules in our own words only.
- The site refresh, the build story and Zach's Dec 23 photos went live Dec 23 (`assets/img/wall/`, `assets/img/holiday/`, from the "Wed Blue hour 2"
  folder). Kept out: the stockings and one ornament (family names), frames with people on the sofa, a reflection in the TV. For new photos: resize them
  and strip EXIF first. Dec 24 set (Autumn's phone, tripod, 1x): `wall/violet-*` and `wall/room-*` line up exactly for the before-and-after slider
  (`.cmpbox` in pages.css + wall.js); `holiday/xmas-*` are the app's eight patterns from one spot. Teal and red are the built-in look Rainbow bursts.
  Leave out the shots with the stocking garland lit (/Glow doesn't run it), and paint out the speaker and TV badges and the console dock's artwork at full size first (they can be read even at 1000 px in the room-light shot); zoom in on every new photo before it goes up (the soda can ornament on the tree is softened for the same reason). The gear list has a Microphones group (`kind: mic`, always optional) since Dec 23.

## Search and AI visibility
Every indexable page has a canonical link (the .html URLs the nav uses; home = https://slashglow.com/) and is in
`sitemap.xml` (bump `lastmod` when a page changes); open.html, capture.html and 404 are `noindex`. The home page carries JSON-LD:
Organization (with `sameAs` = the official profiles: @slashglowstudio on Instagram, Threads, Pinterest, GitHub,
YouTube; @slashglow.com on Bluesky; add TikTok and X once they exist), WebSite and MobileApplication (no prices or
ratings until Play Billing and real ratings exist; add the Play link at public launch). Icons on every page:
`/favicon.ico`, `assets/favicon.svg`, `assets/apple-touch-icon.png`, root-absolute; `assets/logo-512.png` is the
schema logo. Search Console and Bing are verified under Zach's ORX Google account; keep the GoDaddy TXT record. Pinterest claims the site through the
`p:domain_verify` tag on index.html (Dec 25): keep it. It isn't tracking; the separate "Pinterest tag" is, so don't add that one. Plan:
"SEO + GEO pass" doc (https://claude.ai/artifact/GMG5irZQsoZtSdaVD7GnEm) and the launch action list's "Search and
AI visibility" section (https://claude.ai/artifact/MAL1Kkx1NTWkf34cyhsrV4).
