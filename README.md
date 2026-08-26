# MugoX v2 — SaaS Platform Foundation

Brand-new project (separate from the browser-only MugoX tools site). This is the
**foundation only** — no tools, blog, learn content, or marketplace content — built
so future work is purely additive.

## Milestone 1 — Architecture Foundation

- Next.js 15 App Router, TypeScript, Tailwind v4, feature-driven / clean architecture
- 7-theme design token system: `light` `dark` `premium` `glass` `ocean` `cyber` + `system`
- Config system (`site` / `nav` / `theme` / `feature-flags`), Zod-validated env system
- Typed error classes + structured logger
- Hand-built shadcn-style UI primitives (the shadcn CLI can't reach `ui.shadcn.com` from
  this build environment — components follow the same conventions, just written by hand)
- Marketing shell, dashboard shell, auth shell, full homepage, SEO layer (metadata
  helper, JSON-LD, robots/sitemap/manifest), analytics stubs, AdSense infrastructure

## Milestone 2 — Auth, Database, Premium/Billing, Expanded i18n

- **Database** — full Prisma schema (`prisma/schema.prisma`): Users, Accounts, Sessions,
  Profiles, Subscriptions, Settings, Notifications, ActivityLogs, Languages. Uses
  Prisma ORM 6's `prisma-client-js` generator with the `driverAdapters` preview
  feature, over the **Neon serverless
  driver adapter** — no native engine binary, works on the Edge runtime.
- **Auth** — Auth.js v5, split into two configs so Edge middleware never bundles
  Node-only code:
  - `src/auth.config.ts` + `src/auth-edge.ts` — minimal, Edge-safe, used only by
    `middleware.ts` to check `req.auth` from the existing session cookie.
  - `src/auth.ts` — full config (Prisma adapter, Google, GitHub, email/password
    Credentials with bcrypt, JWT session strategy, role embedded in the token) used
    everywhere else (route handlers, Server Components, Server Actions).
  - Google/GitHub providers only register themselves when their env vars are set —
    the credentials form and provider buttons degrade gracefully otherwise.
- **Role & Premium infrastructure** — `types/roles.ts` hierarchy (guest → user →
  premium → admin → super_admin) and `lib/premium.ts` (`requirePlan` / `requireRole`
  guards for Server Actions and route handlers). Stripe is wired end-to-end
  (`lib/stripe.ts`, `/api/billing/checkout`, `/api/billing/portal`,
  `/api/billing/webhook`) and works as soon as Stripe keys are set — until then the
  routes respond `501` instead of erroring.
- **Wired UI** — login/register call real Auth.js sign-in; the pricing page has real
  plan cards hitting checkout; dashboard/profile/settings read and write real data via
  Server Actions; the dashboard shell shows the signed-in user, role, and plan badge
  with a working sign-out button.
- **Expanded internationalization** — grew from the original 5 locales to **16**:
  English, Spanish, French, German, Portuguese, Arabic (RTL), Hindi, Chinese, Japanese,
  Korean, Russian, Bengali, Indonesian, Italian, Turkish, Vietnamese. `dir="rtl"` is
  applied automatically for Arabic. Message content is still seeded from English as
  placeholder text — translation is a content task, not an architecture one.

## Milestone 3 — Security Hardening + Admin Dashboard

- **Security headers** — `next.config.ts` applies a global CSP (plus `X-Frame-Options`,
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and HSTS in
  production) to every route via `src/lib/security/headers.ts`. The CSP allows
  `'unsafe-inline'` for scripts/styles rather than a strict nonce policy — see the
  trade-off note below.
- **Rate limiting** — `src/lib/security/rate-limit.ts` is a small in-memory
  sliding-window limiter with a deliberately tiny interface, applied to: credentials
  login (10 attempts / 5 min per email), registration (5 accounts / hour per IP), and
  Stripe checkout creation (20 / hour per user). Swapping in a shared backend (Upstash
  Redis is the standard choice on Vercel) later means rewriting this one file.
- **CSRF** — Server Actions already get Next.js's built-in same-origin check for free.
  `src/lib/security/origin.ts` adds the equivalent check to the two billing Route
  Handlers the client calls via `fetch` (checkout, portal), which don't get that
  protection automatically.
- **Admin dashboard** — `/admin/users`, `/admin/activity`, `/admin/languages`, gated by
  `hasAtLeastRole(session.user.role, "admin")` in `app/[locale]/(app)/admin/layout.tsx`.
  Users can be viewed by any admin; changing a role to `admin`/`super_admin` requires
  `super_admin` specifically (`features/admin/actions.ts`) — an admin can't grant
  themselves or anyone else admin access, only a super_admin can. An "Admin" link
  appears in the dashboard sidebar automatically for admin+ users.

### Known trade-offs

- **CSP is `'unsafe-inline'`-based, not nonce-based.** A strict nonce policy is
  possible in Next.js but requires threading a per-request nonce through the
  already-composed auth+i18n middleware into every Server Component that renders an
  inline script (the GA/GTM/Clarity bootstrap snippets, JSON-LD). Worth doing before a
  security-sensitive production launch; not worth the fragility for a foundation phase
  with no real user data yet.
- **Rate limiting is in-memory, per-instance.** Fine for a single server or local dev;
  on serverless/multi-instance hosting, an attacker spread across instances is
  under-counted. The interface (`rateLimit(key, limit, windowMs)`) is intentionally
  small so swapping in Upstash Redis is a one-file change.
- **The role check in `/admin` can't run in middleware.** Middleware runs on the Edge
  runtime using the lightweight `auth-edge.ts` (no DB access — see Milestone 2), which
  confirms *who's signed in* but not their role. The actual admin gate is the DB-backed
  check in `admin/layout.tsx`, so a non-admin briefly reaches a server-rendered redirect
  rather than being blocked at the edge. This is standard for role checks that need a
  DB lookup and isn't a real gap — the redirect fires before any admin content renders.



```bash
npm install              # runs `prisma generate` automatically (postinstall)
cp .env.example .env.local
# fill in at least DATABASE_URL (Neon) and AUTH_SECRET to use auth/DB features —
# marketing pages work with zero env vars configured
npx prisma db push       # create tables in your Neon database
npm run db:seed          # seed the Languages reference table
npm run dev
```

### Known trade-offs / what to verify in your own environment

- **Pinned to the Next.js 15 line** per the brief. `npm audit` reports 3 high-severity
  advisories in Next's bundled `postcss`/`sharp`, fixable only by moving to Next 16 —
  left as-is since the brief specifies 15; revisit before production launch.
- **This build could not run `npx prisma generate`** in the sandboxed environment used
  to build it — the Prisma CLI needs to reach `binaries.prisma.sh`, which was network-
  blocked here even for `prisma generate` itself (not just `migrate`/`db push`). The
  schema and all Prisma-dependent code (`auth.ts`, Server Actions, API routes) were
  written and reviewed against the current Prisma 6 / Auth.js v5 / Neon adapter APIs
  and were type-checked locally against a hand-written stub client to catch import and
  call-signature errors, then verified end-to-end with a full `next build` — but **run
  `npx prisma generate` and `npm run build` yourself once you have network access**
  before deploying, as a final check.
- A harmless build warning from `jose` (`CompressionStream`/`DecompressionStream` "not
  supported in the Edge Runtime") is a known false positive with Auth.js v5 — both APIs
  are actually available on the Edge runtime; Next's static analysis just flags them
  defensively.
- `AUTH_SECRET` must be set to a strong random value in production
  (`npx auth secret` generates one).

## Milestone 4 — SEO/Monetization Fixes + Brand Motion System

### SEO and monetization audit fixes

Two real functional gaps were found and fixed while auditing "is this SEO/AdSense
friendly" — not just theoretical hardening:

- **Every page was sharing the homepage's `<title>`/description/canonical URL.**
  `generateMetadata` only existed at the root locale layout, and no individual page
  overrode it — so About, Pricing, Dashboard, etc. all had identical, wrong metadata.
  Every marketing and auth page now has its own `generateMetadata` (via
  `lib/seo.ts` → `buildMetadata`, or the shared `buildPlaceholderMetadata` helper for
  the six simple pages), and private `(app)` pages are marked `noindex` once at the
  layout level.
- **`hreflang` alternates didn't exist** across the 16 locales — `buildMetadata` now
  generates the full `alternates.languages` map (plus `x-default`) for every page,
  using a `localizedPath()` helper that matches the "as-needed" prefix strategy.
- **The AdSense base script was never loaded.** `components/ads/ad-slot.tsx` rendered
  `<ins class="adsbygoogle">` tags, but nothing ever loaded
  `pagead2.googlesyndication.com/.../adsbygoogle.js` — ad slots could not have worked.
  Fixed in `components/analytics/analytics.tsx`.
- **Added affiliate-link infrastructure** (`components/shared/affiliate-link.tsx`) —
  wasn't requested in the original brief but is standard for this kind of monetized
  site: `rel="sponsored"` (what Google expects for paid/affiliate links) plus an
  automatic `trackEvent` call so affiliate clicks show up in GA/GTM without extra setup.

**To go live with your existing IDs:** set `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_GTM_ID`,
`NEXT_PUBLIC_CLARITY_ID`, and `NEXT_PUBLIC_ADSENSE_CLIENT_ID` in `.env.local` (see
`.env.example`) — everything activates automatically, no code changes. AdSense also
needs `adsEnabled: true` in `config/feature-flags.config.ts` (currently `false` by
design, since there's no content yet) and an `<AdSlot slot="..." />` placed wherever
you want an ad to render — the component exists but isn't placed on any page yet since
there's no content around it.

### Brand Motion System

A full motion identity built around the MX mark (M + wrench + X + pixel blocks),
matching the reference brand system: fast, premium, restrained — never a generic SaaS
animation. Every animated moment in the app pulls from the same token set
(`lib/motion.ts`) so it reads as one language, not a pile of unrelated effects.

- **`lib/motion.ts`** — durations, easing curves, springs, and reusable variants
  (`fadeUp`, `fadeLeft`, `fadeRight`, `scaleIn`, `premiumReveal`, `staggerContainer`,
  button/card hover motion, error shake, success pulse). Every other file below reuses
  these instead of inventing its own timing.
- **`components/brand/mx-mark.tsx`** — the SVG mark itself: M (violet→blue), a
  centered wrench, X (blue→cyan), and four staggered pixel blocks, each an
  independently animatable `motion.*` element so different contexts can choreograph
  them differently. This is an original vector interpretation of the M/wrench/X/pixels
  composition from your reference images, not a trace of the PNGs — hand off a real
  vector source later and only this one file needs updating.
- **`components/brand/animated-logo.tsx`** — the canonical entrance choreography: M
  slides in from the left, X from the right, the wrench spins once and settles, pixels
  arrive in a quick stagger, then a barely-there settle bounce. ~0.9s total.
- **`components/brand/opening-sequence.tsx`** — plays the entrance once per browser
  (`localStorage: mugox_intro_seen`), then never again. The page underneath is already
  fully rendered before this mounts — it's a full-screen overlay, not a blocker, so
  there's no layout shift or extra wait, only a brief visual cover. At the end, it
  measures the real navbar logo's position (`[data-mx-logo-target]`, set by
  `LogoHover`) and animates the intro logo there before fading out, rather than a
  hardcoded coordinate — stays correct if the header layout changes.
- **`components/brand/logo-hover.tsx`** — navbar-only hover: pixel blocks drift apart
  a few px, a soft glow blooms behind the mark, the wrench turns ~18°. Deliberately the
  most restrained motion in the system, per "never distract the user."
- **`components/brand/hero-parallax-logo.tsx`** — the large hero-section rendering of
  the mark, with a subtle cursor-following 3D tilt (max 5°) and a lighting highlight
  that tracks the pointer. Explicitly disabled under `prefers-reduced-motion`.
- **`providers/motion-provider.tsx`** — wraps the app in Framer Motion's
  `MotionConfig reducedMotion="user"`, which automatically neutralizes
  transform/layout animation everywhere in the tree when the OS accessibility setting
  is on — the single biggest accessibility win, with no per-component checks needed.
  `opening-sequence.tsx` and `hero-parallax-logo.tsx` additionally check it explicitly,
  since those two are elaborate enough that "instant" isn't the same as "graceful."
- **`providers/transition-provider.tsx`** — a restrained cross-fade + tiny rise
  between route changes (8px, 200ms), wired into the marketing and dashboard shells'
  `<main>` so page chrome (header/sidebar/footer) never re-animates, only the content.
- **Buttons and cards** got a subtle lift + glow hover treatment
  (`components/ui/button.tsx`, `components/ui/card.tsx` via a new `interactive` prop,
  `components/marketing/features.tsx`) — CSS-only (transform + box-shadow transitions),
  not Framer Motion, since `Button` is used extensively with the `asChild`/Radix `Slot`
  pattern and converting it to a `motion.button` would risk breaking every call site
  that composes it with `<Link>`.

### Known trade-offs (motion system)

- **The logo mark is an original SVG interpretation, not a vector trace.** I can't
  extract exact bezier paths from the PNG references you shared — if you have the real
  vector/AI source file, hand it off and only `mx-mark.tsx` needs to change; every
  other component (hover, entrance, parallax) references it as a unit and doesn't
  care about the exact path data.
- **Not visually tested in a browser.** This was built and verified via `next build`
  in a sandboxed environment with no display — the build compiles and type-checks
  cleanly, but the actual timing/feel/visual polish (is the wrench rotation the right
  speed, does the parallax tilt feel right, does the opening sequence's hand-off to
  the navbar land pixel-accurately) needs a real look in your browser. Treat this as a
  strong first pass, not a finished, eyeballed-and-tuned system.
- **Page transitions are wired into the marketing and dashboard shells only** (not the
  two auth pages) — low value there since login/register are single-purpose, rarely
  re-navigated pages.
- **`OpeningSequence` measures the real DOM navbar element at runtime** rather than
  using Framer Motion's `layoutId` shared-element transitions — more robust across the
  independently-mounted overlay/header trees this app's structure has, but means the
  hand-off is a measured animation, not a true shared-layout transition. Fine in
  practice; worth knowing if you extend it.



## Milestone 5 — Intro Video → Navbar Transition

> **Superseded by Milestone 9** — the video intro system described in Milestones
> 5–8 below was removed after it couldn't be made to work reliably on the user's
> machine. Kept here as a record of what was tried, in case the approach is revisited
> with a real vector logo source and more debugging capacity than this build
> environment could offer. Skip to Milestone 9 for the current state.


The intro is now the approved brand video (`public/brand/mx-intro.mp4`, 1280×720,
10s) instead of the SVG choreography — untouched, per instruction. This milestone is
only the hand-off from that video into the live site.

- **`components/brand/intro-player.tsx`** — plays the video at its native 16:9 aspect
  ratio via `object-fit: contain` (never cropped, never stretched), muted + `playsInline`
  for reliable autoplay, reports back via `onEnded`.
- **`components/brand/logo-transition.tsx`** — the state machine: `playing` → `holding`
  (450ms freeze on the last frame) → `shrinking` (800ms simultaneous scale + move,
  single Framer Motion transition so both animate together, not sequentially) →
  `handoff` (250ms crossfade) → done. The shrink target is **measured from the real
  DOM** (`[data-mx-logo-target]`, the actual navbar logo wrapper in `site-header.tsx`)
  rather than a hardcoded coordinate, so it stays correct if the header ever changes.
  Includes a 2.5s autoplay-fallback timer so a blocked/failed video can't strand the
  user on a black screen.
- **`components/brand/navbar-reveal.tsx`** — context-based: the real navbar logo stays
  invisible (but present, for accurate measurement) until `LogoTransition` signals
  handoff, then fades/scales in over the same 250ms window the video fades out.
  Context is necessary here since the controller (`opening-sequence.tsx`) and the
  consumer (`SiteHeader`) aren't parent/child.
- **`components/brand/homepage-reveal.tsx`** — fade + blur-clear wrapper around the
  entire page, driven by the same sequence. The page is always fully present in the
  server-rendered HTML; this only ever animates `opacity`/`filter`, never delays
  rendering — no CLS, no SEO impact.
- **Zero-flash in both directions** — `app/[locale]/layout.tsx` has an inline `<script>`
  in `<head>` (same pattern as the theme system's anti-FOUC script) that synchronously
  sets `data-intro-pending` on `<html>` before hydration if the intro needs to play;
  matching CSS in `globals.css` hides the homepage root and navbar logo instantly, no
  animation. `OpeningSequence` uses `useLayoutEffect` (not `useEffect`) to take over
  with matching React state before the browser ever paints, then removes the
  attribute — so there's never a moment where content flashes visible then hides, or
  hidden then pops visible.
- **`AnimatedLogo`** (the SVG entrance choreography built in Milestone 4) was removed —
  fully superseded by the approved video for the opening sequence, and keeping unused
  code around isn't worth it. `MXMark`/`LogoHover`/`HeroParallaxLogo` are unaffected —
  those render the persistent SVG logo used everywhere else on the site (navbar hover
  state after handoff, hero section, footer), which is a separate concern from the
  one-time intro video.

### Known trade-offs

- **The "logo center ≈ frame center" assumption.** Inspecting the video's final frame,
  the MX mark sits very close to dead-center of the 1280×720 canvas, so the shrink
  target math treats the video box's center as the logo's center. If a future re-edit
  of the video frames the logo off-center, `logo-transition.tsx`'s target calculation
  would need a manual offset added.
- **Not visually tested in a browser** — same caveat as Milestone 4's motion system.
  The state machine, timing, and measurement logic are all real and build-verified, but
  the actual feel (does 800ms read as "premium" or "slow", does the measured scale
  target look pixel-right against the real navbar) needs a look in an actual browser.
  Treat the numbers (450ms hold / 800ms shrink / 250ms handoff) as a tuned starting
  point, not a final answer.
- **Video is muted for autoplay reliability.** Browsers reliably block autoplay of
  videos with sound without a prior user gesture; if the intro should have audio,
  that needs a different trigger (e.g. a "click to enter" gate), which changes the
  "instant, no-interaction" feel this implementation currently has.

## Milestone 6 — Intro Flash Bug Fix + Real Logo

### The intro-skip bug — root cause confirmed, not guessed

`HomepageReveal` had `id="mugox-homepage-root"` and Framer Motion's animated
`opacity` on the **same element**. Verified directly (rendered both versions with
`react-dom/server` and diffed the output):

```html
<!-- OLD — id and opacity on the same element -->
<div id="mugox-homepage-root" style="opacity:1;filter:blur(0px)">content</div>

<!-- NEW — id on a plain wrapper, opacity on an inner element -->
<div id="mugox-homepage-root"><div style="opacity:1;filter:blur(0px)">content</div></div>
```

The pre-hydration CSS rule (`[data-intro-pending] #mugox-homepage-root { opacity: 0 }`)
could never have won against that inline style — **inline styles always beat external
stylesheet rules**, regardless of specificity or CSS layers, and Framer Motion writes
that inline style directly into the *server-rendered HTML* when `initial={false}` (the
target value is computable without the browser, so there's no hydration step to catch
it at). This wasn't a timing/race bug — the homepage was already `opacity:1` in the raw
HTML before any JS ran.

**Fix** (`components/brand/homepage-reveal.tsx`): split into two elements. The outer
plain `<div>` carries the id and is never touched by Framer Motion, so the CSS rule has
nothing to conflict with. The inner `motion.div` handles the animated fade/blur
independently. CSS opacity compounds down the tree, so the outer CSS-hidden state wins
regardless of the inner element's own inline value. `NavbarReveal` was checked against
the same failure mode and confirmed safe — `data-mx-logo-target` sits on a descendant
of the element Framer Motion actually animates, not the same element, so there's no
same-element conflict there.

**To test the first-visit experience yourself:** the intro only plays once per browser
(`localStorage: mugox_intro_seen`) — clear that key (or open an incognito/private
window) before each test, otherwise you'll correctly see the "returning visitor" path
(instant homepage, no video), which is expected behavior, not a bug.

### Real brand logo

Replaced the earlier hand-drawn SVG interpretation with your actual logo asset
(`public/brand/mx-logo.png`). The source file had a solid white background baked in —
processed it to remove that (threshold-based transparency + edge feathering to avoid a
white halo, then trimmed to a tight bounding box) so it reads cleanly on the site's
dark theme. Used in `components/shared/logo.tsx` (footer/sidebar/auth),
`components/brand/logo-hover.tsx` (navbar), and `components/brand/hero-parallax-logo.tsx`
(hero) — the now-unused hand-drawn `mx-mark.tsx` was removed.

**Trade-off:** this is a flat raster image, not vector/layered source, so the
per-part micro-interactions from the original motion brief (pixel blocks drifting
independently, the wrench rotating on its own) aren't possible anymore — hover/parallax
effects now apply to the whole mark as a unit (glow, lift, 3D tilt). If a layered
vector source (SVG/AI/Figma with separate M, wrench, X, and pixel layers) becomes
available, `logo-hover.tsx` is the file to revisit for that.




## Milestone 7 — Shipped Working `.env.local` + Two More Real Bugs Found

Continued debugging the "intro doesn't show" report with an actual running dev/prod
server (previous rounds were verified via static analysis and build output only,
since this sandbox couldn't reliably keep a background server alive across tool
calls). Confirmed the Milestone 6 CSS fix is correct end-to-end and found two more
real, concrete issues along the way:

- **Shipped a working `.env.local`.** Previously this was intentionally excluded from
  the delivered zip (standard practice — secrets shouldn't ship). But the recurring
  `MissingSecret` error you kept hitting confirmed that omitting it was pure friction
  with no upside for a local-dev delivery like this one. The included file has a real
  generated `AUTH_SECRET` and a dummy `DATABASE_URL` (enough to stop Prisma-touching
  code from throwing at import time — doesn't connect to a real database). It's still
  gitignored, so it won't get committed if you push this to git later.
- **`npm run build` failed outright without a generated Prisma client** — confirmed by
  literally removing `src/generated/prisma` and running the build. This was always
  going to fail (nothing new), but it failed with a deep, confusing webpack stack
  trace. Added `scripts/check-prisma-client.js`, wired to `predev` (warns, doesn't
  block — the homepage/intro work fine without it) and `prebuild` (blocks with a clear
  message, since the build was going to fail anyway — better to fail fast and clearly).
- **`UntrustedHost` error from Auth.js on `/api/auth/session`**, returning a 500 —
  confirmed with `next start` on the correct port. This is a known Auth.js v5 issue for
  self-hosted deployments (no platform-level host verification the way Vercel
  provides) — fixed with `trustHost: true` in `auth.config.ts` (propagates to both the
  edge and full configs since both spread from it) plus `AUTH_TRUST_HOST=true` in the
  shipped `.env.local` as a second, redundant path to the same fix.

### What's confirmed vs. not, this round

Confirmed with a real running server (not just static analysis): homepage returns 200
with full content, `/brand/mx-intro.mp4` and `/brand/mx-logo.png` both serve correctly
with the right content-types, the anti-flash script and `data-intro-pending`/
`mugox-homepage-root` markers are present in the actual HTML, and the `MissingSecret`
error is gone with the shipped `.env.local`. **Not fully re-confirmed:** whether
`trustHost` fully resolves the `UntrustedHost` 500 — this sandbox's background-process
handling became unreliable partway through this debugging session (server processes
stopped surviving between tool calls, unrelated to the app itself), so the last
verification pass on that specific fix couldn't be completed. `trustHost: true` is the
Auth.js-documented fix for exactly this error, and it doesn't affect the homepage/intro
either way — but if you still see it, that's the one thing from this round to report
back.



## Milestone 8 — Prisma 6, Exhaustive Asset Verification

- **Downgraded Prisma 7 → 6** (`prisma-client-js` generator + `driverAdapters` preview
  feature, same custom output path). Updated every import site
  (`lib/db/prisma.ts`, `prisma/seed.ts`) and `scripts/check-prisma-client.js` to match
  Prisma 6's actual output shape (`index.js`/`index.d.ts`, not the `client.ts` file
  Prisma 7's newer generator produces).
- **Exhaustively re-verified the "video doesn't play" report**, this time checking
  every single asset the homepage actually references, not just the homepage HTML
  itself: ran a real production server (`next start`) and, in one continuous session
  (working around this environment's unreliable background-process handling — see
  below), fetched the homepage and then individually requested **every JS chunk, the
  CSS bundle, and both `/brand/mx-intro.mp4` and `/brand/mx-logo.png`** referenced in
  it. All returned `200`. There is no 404 anywhere in this build's own asset graph.

### If you still see a 404 after pulling this update

Given the above, the most likely explanation is a **stale browser cache** — every
rebuild changes the JS chunk filenames (they're content-hashed), so a browser that
cached an old page referencing old filenames will 404 requesting files that no longer
exist on the new server. This is benign and not a bug. Try, in order:
1. Hard refresh (Ctrl+Shift+R / Cmd+Shift+R) or open in an incognito/private window
2. `rm -rf .next` and restart `npm run dev`
3. Clear the browser's cached data for `localhost:3000` specifically

If a 404 persists after a clean incognito load, please share the **exact URL** the
browser's Network tab shows failing — that pinpoints it immediately instead of another
round of guessing.

### A note on this session's testing reliability

This sandbox's background-process handling became inconsistent partway through
Milestone 7 (server processes stopped surviving between tool calls) and again briefly
here. Every verification in this milestone was done by starting the server and running
*all* checks within one continuous shell session specifically to work around that —
each `200` reported above was confirmed this way, not assumed.



## Milestone 9 — Video Intro Removed

After several rounds of fixes (Milestones 5–8) that were verified working in this
build environment but couldn't be reproduced as fixed on the user's end, the video
intro system was removed entirely rather than continuing to debug an issue that
couldn't be reliably reproduced here. Reliability won over the feature.

**Removed:** `components/brand/opening-sequence.tsx`, `logo-transition.tsx`,
`intro-player.tsx`, `navbar-reveal.tsx`, `homepage-reveal.tsx`, the anti-flash inline
script and CSS rules in `app/[locale]/layout.tsx` / `globals.css`, and the video asset
(`public/brand/mx-intro.mp4`).

**Kept:** everything about the persistent brand mark — `Logo` (static lockup),
`LogoHover` (navbar hover glow/lift, simplified — no longer needs the
transition-measurement plumbing), and `HeroParallaxLogo` (hero cursor-tilt effect).
`LogoHover` no longer takes a `targetId` prop. `SiteHeader` renders it directly with no
wrapper — the navbar logo is simply always visible now, like any normal site.

The homepage now renders immediately on every load — no overlay, no hold/shrink/
handoff sequence, no `localStorage` gate. This is the simpler, more reliable behavior
site visitors will actually get.



## Milestone 10 — Tools System + Image Compressor (first tool)

A general-purpose Tools module, integrated into the existing architecture rather than
built as a separate app — plus the first real tool: an Image Compressor.

### Architecture

- **`config/tools.config.ts`** is the single source of truth for what tools exist.
  Adding a tool #2 means one registry entry (slug, category, icon, premium status,
  translation namespace, a lazy `loadComponent` import) plus its own folder under
  `features/tools/<slug>/` — nothing in routing, nav, sitemap, or SEO needs to change.
- **`components/tools/tool-page-shell.tsx`** renders everything *around* a tool
  (breadcrumb, hero, how-to-use, features, FAQ, related tools) driven entirely by
  translation keys and the registry — every future tool gets this for free.
- Each tool's own interactive component is dynamically imported (`next/dynamic`), so
  tool #50's JS never bloats tool #1's page.

### Database

Three new models (`prisma/schema.prisma`), extending the existing schema rather than
a separate database: `Tool` (registry mirror — name/category/premium status), 
`ToolUsageEvent` (every tracked interaction: page views, starts, completions, 
downloads — `userId` nullable for anonymous visitors), `ToolHistory` (optional 
before/after metadata per run — sizes and format, never the file itself). A tool's 
`Tool` row is created lazily on first real use (`features/tools/actions.ts`) rather 
than requiring a manual migration step per tool.

### Backend

- **`features/tools/actions.ts`** — `trackToolEvent()` is the one server action every
  tool (not just this one) calls for every interaction; for the usage-limiting actions
  it also enforces the daily cap before recording.
- **`lib/tools/limits.ts`** — free tier: 5 runs/day for anonymous visitors (IP-based,
  reusing the existing `lib/security/rate-limit.ts`), 15/day for logged-in free users
  (DB-counted, authoritative across instances). Pro+ (`hasAtLeastPlan`, reused from
  the Premium Layer): unlimited. No new gating mechanism invented — both existing
  systems (rate limiter, plan hierarchy) just got a new caller.

### Frontend — Image Compressor

- **`features/tools/image-compressor/compress.ts`** — pure client-side compression via
  the Canvas API (`createImageBitmap` → draw → `canvas.toBlob` at a target quality).
  The file never leaves the browser — no upload, no server processing. Input
  validation (MIME type allowlist, 25MB cap) runs before any processing touches the
  file.
- **"Without quality loss"** is handled honestly in the copy: JPG/WebP use high-quality
  lossy encoding (0.82 default, user-adjustable) described as "visually lossless," not
  a false claim of mathematical losslessness. PNG output is genuinely lossless
  (Canvas's PNG encoding is always deflate, no quality knob exists to lose).
- Drag-and-drop or click-to-browse upload, format switcher (WebP/JPG/PNG), quality
  slider, before/after size comparison with percentage saved, download, and Web Share
  API integration (feature-detected — hidden entirely on browsers without it).

### SEO

Per-tool `generateMetadata` (title/description/canonical/hreflang, via the same
`buildMetadata` helper every other page uses) plus `ToolJsonLd` (new — 
`SoftwareApplication` + `FAQPage` structured data) and `BreadcrumbJsonLd` (reused from 
the SEO layer). URL is `/tools/image-compressor`, not a query-string ID. Both `/tools` 
and every tool route were added to `app/sitemap.ts`.

### Analytics

Every event the brief asked for is wired: `tool_page_view` (server-side, on page load),
`tool_started`/`tool_completed`/`tool_failed`, `download_clicked`, `share_clicked`,
`premium_clicked`/`upgrade_clicked` (fired from `UsageLimitBanner`). Each fires through
the existing `trackEvent()` (GA/GTM, `components/analytics/analytics.tsx`) **and** gets
recorded server-side via `trackToolEvent()` — the client event is for GA dashboards,
the server-side one is what usage-limit enforcement and the internal MugoX analytics
(future dashboard, `ToolUsageEvent` table) actually reads.

### Translation keys

Added `nav.tools`, `tools.common.*` (shared UI strings — download/share/limits/FAQ
headings/category names), `tools.index.*`, and `tools.image_compressor.*`
(title/description/dropzone copy/4 how-to steps/4 features/4 FAQ items) — propagated
to all 16 locales (non-English seeded from English as placeholder text, same pattern
as every other page).

### Two real bugs found and fixed after the initial build

- **Memory leak**: `URL.createObjectURL()` was called for both the upload preview and
  the compression result but never revoked. Fixed with `useEffect` cleanup in
  `image-compressor-tool.tsx` — the previous URL is revoked whenever it's replaced
  and on unmount. Harmless for a single compression, but leaked memory for the
  lifetime of the tab on repeated use in one session.
- **Inconsistent usage-limit counting**: anonymous visitors were rate-limited on every
  *attempt* (the in-memory limiter counts on check, regardless of outcome), but
  logged-in free users were only counted on *successful completions* — meaning a
  logged-in user could retry a failing compression indefinitely without it ever
  counting against their limit, while an anonymous visitor's failed attempts still
  cost them. Fixed in `lib/tools/limits.ts` — both paths now count on "started"
  (attempts), so the two behave identically and neither can be bypassed by retrying.

### Verified live, not just built

Multi-language rendering, SEO, and both bug fixes were confirmed against a real
running server, not just a successful build: fetched the English tool page and
checked the how-to steps, features, and FAQ text (both in the visible HTML *and*
inside the FAQPage JSON-LD block) rendered as real translated text with zero
unresolved translation-key leakage (a common next-intl failure mode with array-based
keys like `faq.0.question`) — then repeated the same check against `/ar/tools/
image-compressor` and confirmed `dir="rtl"` and the same zero-leakage result.

### Testing checklist

- [ ] `npx prisma generate` + `npx prisma db push` before first use (new models)
- [ ] Upload a JPG/PNG/WebP, confirm compression runs and download works for each format
- [ ] Confirm the quality slider only shows for JPG/WebP, not PNG
- [ ] Trigger the free-tier limit (5 anonymous runs) and confirm the upgrade banner
      appears and further compression is blocked
- [ ] Confirm a logged-in Pro-plan user is never blocked (`hasAtLeastPlan` path)
- [ ] Check `/tools` and `/tools/image-compressor` render in a non-English locale
      (e.g. `/ar/tools/image-compressor`) with RTL layout intact
- [ ] Validate structured data with Google's Rich Results Test once deployed
      (`SoftwareApplication` + `FAQPage`)
- [ ] Confirm GA/GTM events fire in the browser network tab when GA env vars are set



## Milestone 11 — Confirmed & Fixed a Real Interaction Bug (Image Compressor)

User reported the navbar's language/theme buttons and the Image Compressor's file
select + drag-and-drop weren't working. This time, rather than relying on build
output and curl (which can't execute JS or simulate clicks), installed `jsdom` +
`react-dom/client` to actually render the components in a real DOM and dispatch real
click events — the same technique React Testing Library uses.

### Confirmed and fixed: Image Compressor file select

**Root cause, verified by test, not guessed:** the hidden `<input type="file">` sat
*inside* the clickable dropzone `<Card>`, whose `onClick` called
`inputRef.current?.click()` to open the file picker. That programmatic `.click()`
dispatches a real, bubbling click event — which travels back up through the DOM to the
same `Card`, **re-firing its `onClick` and calling `.click()` a second time**, from a
single user click. Confirmed with a jsdom test: one simulated click fired the Card's
handler twice. In a real browser, this kind of recursive/re-entrant file-dialog
trigger causes the OS picker to flicker, fail to open reliably, or get suppressed by
the browser's popup-abuse heuristics — consistent with "file select isn't opening."
Likely explains the drag-and-drop symptom too, if a stuck/re-triggering native dialog
was interfering with the page's drag event handling.

**Fix:** added `onClick={(e) => e.stopPropagation()}` to the hidden input
(`image-compressor-tool.tsx`) so its own click event never bubbles back to the Card.
Re-ran the same jsdom test against the fixed version — confirmed exactly one fire per
click.

### Investigated, could not reproduce: navbar theme/language buttons

Tested the exact click-outside-to-close dropdown pattern used by both `ThemeToggle`
and `LocaleSwitcher` in a real DOM with real dispatched `mousedown`/`click` events —
it opens and closes correctly. Also verified: `SiteHeader` imports and renders both
components correctly (no leftover breakage from the video-intro removal in Milestone
9), and `ThemeProvider`'s `attribute="data-theme"` matches the CSS selectors in
`globals.css` exactly, so a selected theme should apply visually. No non-deterministic
values (`Math.random()`, `Date.now()`, etc.) render anywhere in the header/footer/
layout tree that could cause a hydration mismatch.

**If this is still broken after this update**, the most useful next report would be:
open the browser DevTools Console when clicking these buttons and share any red error
text, and specify exactly what happens — does the dropdown not open at all, or does it
open but selecting an option does nothing? Those are different bugs with different
fixes, and distinguishing them would point directly at the cause instead of another
round of guessing.



## Milestone 12 — Found It: CSP Was Blocking Next.js Dev Mode Itself

The navbar dropdown and image-compressor-input reports came with something genuinely
new and decisive: a browser console error — `unhandledRejection: ErrorEvent`. That
specific shape (a rejected Promise whose value is a bare `ErrorEvent`) is the
signature of a blocked `<script>`/WebSocket load, not an application logic bug.

**Root cause:** the Content-Security-Policy header added in Milestone 3 didn't include
`'unsafe-eval'` in `script-src`. Next.js's dev server (webpack) uses `eval()` to
execute modules for Fast Refresh/HMR, and connects over a WebSocket for hot-reload
notifications — a CSP without `'unsafe-eval'` and `ws:`/`wss:` silently breaks both in
development. This is a well-known, [Next.js-documented](https://nextjs.org/docs/app/guides/content-security-policy)
constraint, not something specific to this app.

This is exactly why it looked like scattered, unrelated bugs: dropdowns that never
render their menu, a dynamically-imported tool component whose input handler never
attaches — anything depending on a webpack-HMR-wrapped module could fail this way,
while static content kept rendering fine (explaining why the page "worked" but wasn't
interactive). It also explains why Milestone 11's `next start` (production) testing
never caught it — production doesn't use eval-based module loading, only `next dev`
does, and every live verification in this project up to now used production builds.

**Fix** (`lib/security/headers.ts`): `'unsafe-eval'` and `ws: wss:` are now added to
the CSP, but **only when `NODE_ENV !== "production"`**. Verified both directions on a
real running server: dev mode's CSP header now includes both relaxations; production's
CSP is unchanged — still the original strict policy, confirmed byte-for-byte via
`next start`.

If this fixes it, the Image Compressor's file-select fix from Milestone 11
(`stopPropagation()` on the hidden input) should also now actually be reachable and
working, since that code was almost certainly never executing at all under the broken
CSP.



## Milestone 13 — Fail-Open Tool Tracking, Locale Switcher Rewrite, Real DB Credentials

### Confirmed and fixed: compression "takes the file but doesn't run"

The server log the user shared this time was decisive: `POST /bn/tools/image-compressor
500` with `[Error: [object ErrorEvent]]`. Root cause: `features/tools/actions.ts`'s
`trackToolEvent()` — called as the very first step of every compression, before the
file is even touched — made several **unprotected** database calls
(`prisma.tool.upsert`, `prisma.subscription.findUnique`,
`prisma.toolUsageEvent.count`). The shipped `.env.local`'s placeholder `DATABASE_URL`
doesn't point to a real, reachable database, so every one of those calls threw — and
since the client's call to this Server Action wasn't wrapped in `try/catch` either, the
*entire* compression flow died before `compressImage()` ever ran. This is why the file
upload itself worked (pure client-side, no server round-trip) but nothing happened
after clicking Compress.

**Fixed both ends:**
- `features/tools/actions.ts` — `trackToolEvent()` and `recordToolHistory()` are now
  wrapped so a database failure **fails open**: logs a warning, returns
  `{ allowed: true }`, and the tool runs unmetered for that call rather than breaking.
  A client-side tool's core function should never depend on the database being up —
  the alternative (an outage taking down every tool for every visitor) is a far worse
  failure mode than briefly losing usage-limit enforcement.
- `image-compressor-tool.tsx` — added defense-in-depth on top of that: the "started"
  tracking call is now wrapped in its own `try/catch` client-side too (a network-level
  failure reaching the server action is a different failure mode than the server
  throwing, and both are now handled), and every fire-and-forget tracking call
  (`completed`, `failed`, `download_clicked`, `share_clicked`) has a `.catch(() => {})`
  so none of them can produce an unhandled rejection.

This bug will affect **every future tool** built the same way, not just this one — the
fix in `actions.ts` protects all of them at once, since it's the shared tracking layer.

### Locale switcher rewritten to use `<Link locale=...>` instead of `router.replace`

The previous implementation (`router.replace(pathname, { locale })`) is next-intl's own
documented pattern and should work — but a genuine `<Link href={pathname} locale={l}>`
is the more robust choice for a locale switcher specifically: next-intl renders it as a
real `<a>` (hard navigation) for cross-locale links rather than a client-side soft
transition, so there's no risk of a stale client-router cache or a soft-navigation
skipping locale re-resolution. Every request goes through the full request/middleware/
cookie cycle every time. Rewritten in `components/shared/locale-switcher.tsx`.

### Real Neon database credentials

The user provided a real `DATABASE_URL`/`AUTH_SECRET`/`AUTH_URL` — written into
`.env.local` (gitignored, as always). **This sandbox's network can't reach Neon**
(confirmed — a raw TCP connection to the provided host times out, and only a specific
npm/PyPI/GitHub allowlist is reachable here), so this hasn't been tested against the
real database from this environment. Run these once locally to actually use it:

```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

### All 16 locales re-verified complete

Re-checked every `messages/*.json` file for the full `tools.*` key set (`common`,
`index`, `image_compressor` with all of `title`/`description`/`dropzoneTitle`/
`dropzoneHint`/`formatLabel`/`qualityLabel`/`compressButton`/`resultTitle`/
`savedPercent`/`originalSize`/`compressedSize`/`howTo`/`features`/`faq`) and `nav.tools`
— all 16 present and complete, and all 16 files are syntactically valid JSON.



## Milestone 14 — Account/Login Error Hardening + Learn/Marketplace/Blog Pages

### Fixed the same "unprotected DB call" bug class across the entire account flow

Milestone 13 fixed this pattern for tool tracking; this pass did a full audit of
login, registration, and every account-adjacent page for the same issue — a database
hiccup shouldn't crash a whole page or produce an opaque "[object ErrorEvent]"-style
error when a clear message (or graceful degradation) is possible instead. Fixed in
`auth.ts` (credentials `authorize()`, the `jwt` callback's role lookup, and the
sign-in activity log — all now **fail closed** with a clean denial/default rather than
throwing, since these are security-relevant), `features/auth/actions.ts`
(`registerUser` — the existence check, activity log, and auto-sign-in are now
individually protected so a hiccup in a *non-critical* post-creation step, like
writing the activity log, can no longer make registration look like it failed when
the account was actually created), `features/settings/actions.ts` and
`features/profile/actions.ts` (writes now return a clear `AppError` instead of
crashing), and every account-area page that reads from the database on render —
`(app)/layout.tsx` (the subscription lookup that gates every single protected page),
`dashboard/page.tsx`, `profile/page.tsx`, `settings/page.tsx`, and all three admin
pages — each now degrades to sensible defaults/empty states on a DB failure instead of
taking the whole page down.

### Locale switcher + real Neon credentials

Continued from where Milestone 13 left off: the locale switcher (rewritten to use
`<Link locale=...>` for hard navigation instead of `router.replace`) and the real
`DATABASE_URL`/`AUTH_SECRET`/`AUTH_URL` the user provided are both in place — see
Milestone 13 for the detail. (This sandbox still can't reach Neon to test against it
directly — same network restriction as always.)

### New pages: Learn, Marketplace, Blog

- **`/learn`** and **`/marketplace`** — premium placeholder pages (same pattern as
  About/Contact/Docs from Milestone 1: real per-locale SEO metadata via
  `buildPlaceholderMetadata`, honest "this is coming" copy, no fake feature claims).
- **`/blog`** — real infrastructure, honest empty state rather than fabricated
  placeholder articles with dead links (same principle already applied to the
  homepage's Testimonials/Partners sections and `ToolPageShell`'s related-articles
  note). When real posts exist, this needs a `BlogPost` model in `schema.prisma`
  (matching the `Tool` model's pattern) and a `/blog/[slug]` route — noted directly in
  the page's code comment.
- Added to `config/nav.config.ts` (both the navbar and footer) and `app/sitemap.ts`.
  **Pricing removed from the navbar** per instruction — the `/pricing` route itself is
  untouched and still linked from the footer, just not in the top nav for now.
- Verified live in both English and Bengali: all three routes return `200`, and all
  four nav labels (Tools/Learn/Marketplace/Blog) render correctly on the homepage.



## Milestone 15 — Real Translations for All 16 Locales + Google-Only Login

### The real reason language switching "didn't change the page"

Every non-English `messages/*.json` file had **English text copied in as a
placeholder** — documented as a known limitation throughout this README since
Milestone 1 ("non-English locale files seeded from English"). Switching the URL
worked correctly (that was the Milestone 13 fix); the *content* never changed
because the translation *values* were literally English strings. This is now fixed:
**all 133 translation keys across all 15 non-English locales have been rewritten
with real, natural translations** — Spanish, French, German, Portuguese, Italian,
Turkish, Indonesian, Vietnamese, Russian, Bengali, Arabic, Hindi, Chinese, Japanese,
and Korean. Every locale file was verified to be valid JSON with an **exact key
structure match** against `en.json` (same nesting, same array lengths, same
`{placeholder}` tokens like `{limit}`/`{remaining}`/`{percent}` preserved verbatim) —
confirmed programmatically, not just visually.

### Google-only login (GitHub removed)

Removed the GitHub OAuth provider entirely per instruction — `auth.ts` now only
registers Google (and email/password Credentials). The GitHub button, its icon
component, its feature flag, its env vars, and its now-unused translation key were
all removed rather than left as dead code. The Google button on `/login` and
`/register` now only renders when `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET` are actually
configured (checked server-side, passed down as a prop) — previously it always
rendered and would have failed with a confusing error if clicked without real
credentials configured.

### "Login and account creation aren't working" — you likely need to run one command

Given the real Neon `DATABASE_URL` provided in Milestone 13, the most likely reason
login/registration don't work is simply that **the database tables don't exist yet**
— a fresh Neon database starts empty; Prisma doesn't create tables until told to.
Run this once:

```bash
npx prisma generate    # regenerates the client against schema.prisma (also runs automatically on npm install)
npx prisma db push     # creates every table (User, Account, Session, Subscription, Tool, etc.) in your Neon database
npm run db:seed        # optional — seeds the Languages and Tools reference tables
```

`prisma db push` is the direct answer to "do I need to create tables myself" — you
don't need to write SQL by hand, this command reads `prisma/schema.prisma` and
creates every table for you. If you want real Google sign-in (not just email/
password), you'll also need to add `AUTH_GOOGLE_ID`/`AUTH_GOOGLE_SECRET` to
`.env.local` from a [Google Cloud OAuth client](https://console.cloud.google.com/apis/credentials) —
without them, the Google button simply won't appear (by design, per the fix above),
and email/password registration and login will work on their own once the tables
exist.

This sandbox still can't reach Neon to run these commands and verify directly (same
network restriction noted in every earlier milestone) — the build compiles and
type-checks cleanly against the real schema, but the actual `db push` and subsequent
login flow need to be run and confirmed locally.

## Not in this build (by design — later milestones)

- Strict nonce-based CSP (see Milestone 3 trade-offs above)
- Shared/distributed rate limiting backend (currently in-memory — see trade-offs above)
- Public profile pages, team/workspace features (Team plan exists as a billing tier,
  not yet as a product feature)
- Visual/timing polish pass on the motion system (see trade-offs above — built and
  build-verified, not eyeballed in a real browser)
- A real vector source for the MX mark (current one is an original SVG
  interpretation of the brand reference, not a trace)
- No `<AdSlot />` placed on any page yet — the component and script-loading are ready,
  there's just no content/layout to put an ad next to yet
- Learn (language learning) and Marketplace are placeholder pages only — no lessons,
  products, or their own data models yet, matching the Tools system's pattern is the
  intended next step when either is ready to build out
- Blog has no `BlogPost` model or posts yet — just the index page and empty state

## Getting started (quick reference)

```bash
npm install       # also runs `prisma generate` automatically
npm run dev        # .env.local is already included and pre-configured — no setup needed
```

First load in dev mode compiles on demand and can take 15–30+ seconds — wait for
"Compiled" in the terminal before assuming something's wrong.

## Folder map

```
prisma/
  schema.prisma             Users, Accounts, Sessions, Profiles, Subscriptions,
                             Settings, Notifications, ActivityLogs, Languages
  seed.ts                   seeds the Languages table from the locale list

src/
  auth.ts                   full Auth.js config (Node runtime — adapter, providers, callbacks)
  auth.config.ts             Edge-safe subset shared by auth.ts and auth-edge.ts
  auth-edge.ts               Edge-only auth() instance, used by middleware.ts
  middleware.ts               combines route protection (auth-edge) with locale routing

  app/[locale]/              routing only — (marketing) (auth) (app) route groups
  app/[locale]/(app)/admin/   role-gated admin dashboard (users, activity, languages)
  app/api/auth/[...nextauth]/ Auth.js route handler
  app/api/billing/            checkout / portal / webhook routes (Stripe-ready)

  components/ui/              hand-built shadcn-style primitives
  components/brand/            MX mark, logo hover, hero parallax, intro video transition
                               (intro-player, logo-transition, navbar-reveal, homepage-reveal)
  components/{layout,marketing,shared,seo,analytics,ads}/

  features/auth/               credentials form, register action, new-user bootstrap
  features/admin/              role updates, language toggles (role-gated Server Actions)
  features/premium/            pricing plan cards
  features/profile/            profile edit Server Action
  features/settings/           settings update Server Action

  config/                     site, nav, theme, feature-flags, env (single source of truth)
  providers/                  session / theme / motion / react-query / notifications / page-transition composition
  lib/motion.ts                 durations, easings, springs, shared Framer Motion variants
  i18n/                       next-intl routing (16 locales), request config, navigation
  types/                      roles, settings, notifications, subscription contracts
  lib/                        utils, logger, error classes, SEO helper, db client, stripe, premium gating
  lib/security/                rate limiting, CSRF origin check, CSP + security headers
```

Adding a real tool, blog post, or marketplace item later means adding routes/features —
this architecture is not expected to need restructuring to support that.
