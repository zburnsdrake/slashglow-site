# slashglow.com: notes for Claude

The public website for /Glow: Light Studio (the app lives in zburnsdrake/Glow-Smart-Controller; read its CLAUDE.md
for the product, decisions and current state). Static HTML on GitHub Pages, custom domain slashglow.com (`CNAME`,
DNS at GoDaddy). Every push to `main` is live within a minute or two, so work on a branch when a change isn't ready.

## Map
- Pages: index (short, three doors to the place pages), cars, media-center, holiday, community, plan, open, testing, privacy, 404 (`builds/` for build stories, see below), and
  capture (controller capture helper, `noindex`, not in the nav or sitemap; the app links to it for untested
  controllers with `?name=<model>&kind=car|rgb|pixel|string`; script `assets/capture.js`, stores only in the browser).
  `assets/pages.css` styles the home sections, media-center and holiday; `wall.js` and `tree.js` draw their scenes (tree.js copies
  the app's eight `STRING_PATTERNS`: keep them in step). All menus list the same five pages.
  **Launch day:** paste the Play link (no tracking tags) into `GLOW_SITE.play` in `assets/site.js` and bump its `?v=`. Every
  `data-cta` link becomes "Get it on Google Play", `data-prelaunch` parts disappear and `data-launch` parts show.
  Scripts in `assets/` (`site.js` sign-ups, `planner.js` website planner chat, `community.js` gallery, `testing.js`).
- `catalog.json` and `planner.json` are copies from the **private** repo zburnsdrake/slashglow-planner (which also
  holds the planner rules and the Cloudflare Worker for `/session`, `/chat`, `/ai`). Edit them there, run its
  `scripts/sync.sh ../slashglow-site ../glow-lights`, then `node test/test.mjs` there. Never put planner rules here.
- `scripts/build-testing.mjs` writes the tested-gear list into testing.html as plain HTML (sync.sh runs it).

## Rules
- Brand: `BRAND.md`. Above all: **Inter is the only typeface. Never use Space Grotesk** (headings, logo, mockups,
  images, the app). "/Glow" in text; "/Glow: Light Studio" for the app name.
- Copy is brand-neutral and honest: don't fake unbuilt features; name a controller family's stock app (e.g. SP110E /
  LED Hue) only once that family is Tested; "replace X app" pages wait until it is.
- Photos: no kids on camera, no TV screen content we don't own, no speaker/TV brand marks, no AI enhancement.
- Analytics never on open.html; no tracking tags on Play or Google Groups links.
- Sign-ups post to Google Forms (`GLOW_SITE` in `assets/site.js`); form questions come from
  `scripts/signup_fields.py`. Bump the `?v=` on `assets/site.js` links when it changes.
- Google accounts: ORX-owned accounts (sign-up forms and their Apps Script project, the sign-ups sheet, Play
  Console, Cloudflare, Search Console) only in Zach's **ORX Chrome profile**; check the signed-in account first. In
  Apps Script, confirm the function dropdown shows the function you mean before pressing Run.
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
- Branch `refresh` (Dec 22) holds the site refresh and the build story from the old `builds` branch (`builds/media-center.html`, the
  Builds section on community.html, the privacy text). It merges once Zach has approved it. His Dec 23 photos are in (`assets/img/wall/`, `assets/img/holiday/`, from the
  "Wed Blue hour 2" folder): the TV walls gallery and Room mix section, the holiday tree and bush, the home doors, slot 6 of the story. Kept out: the
  stockings and one ornament (family names), frames with people on the sofa, a reflection in the TV. The TV walls page describes Room mix, so the
  closed test should be on #310 or later when it goes live. For new photos: resize them and strip EXIF first; merge main in again if it has moved.

## Search and AI visibility
Every indexable page has a canonical link (the .html URLs the nav uses; home = https://slashglow.com/) and is in
`sitemap.xml` (bump `lastmod` when a page changes); open.html, capture.html and 404 are `noindex`. The home page carries JSON-LD:
Organization (with `sameAs` = the official profiles: @slashglowstudio on Instagram, Threads, Pinterest, GitHub,
YouTube; @slashglow.com on Bluesky; add TikTok and X once they exist), WebSite and MobileApplication (no prices or
ratings until Play Billing and real ratings exist; add the Play link at public launch). Icons on every page:
`/favicon.ico`, `assets/favicon.svg`, `assets/apple-touch-icon.png`, root-absolute; `assets/logo-512.png` is the
schema logo. Search Console and Bing are verified under Zach's ORX Google account; keep the GoDaddy TXT record. Plan:
"SEO + GEO pass" doc (https://claude.ai/artifact/GMG5irZQsoZtSdaVD7GnEm) and the launch action list's "Search and
AI visibility" section (https://claude.ai/artifact/MAL1Kkx1NTWkf34cyhsrV4).
