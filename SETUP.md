# Setup — mugox-v2

This package excludes `node_modules`, `.next`, and `src/generated/prisma` (all
regenerated automatically). Follow these steps after unzipping.

## 1. Install dependencies

```bash
npm install
```

This automatically runs `npx prisma generate` via the `postinstall` script,
which creates `src/generated/prisma` — the Prisma client, correctly built for
**your** machine/OS. (A previous copy of this project had a client baked for
one specific Windows machine, which is why it broke elsewhere. That's now
fixed: the folder is gitignored and always freshly generated.)

## 2. Set up environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local` with your own values (database URL, auth secrets, etc).
If you already have a working `.env` or `.env.local` from before, you can
keep using it — nothing about env handling changed.

## 3. Run it

```bash
npm run dev       # local development
npm run build     # production build — verified working, see note below
npm run start     # run the production build
```

## What changed / what to verify

- **36 tools** are now live (was 1): all text, developer, calculator, image,
  PDF, business, and Word tools from the old mugox app, rebuilt to fit this
  app's architecture (tracking, premium gating, i18n).
- **16 languages** fully translated for every tool (title, description,
  how-to, features, FAQ) — `es, fr, de, pt, it, ru, ja, ko, zh, ar, hi, bn,
  vi, id, tr` plus the original `en`. If any single string is ever missing
  in a locale, the site now falls back to English instead of breaking
  (see `src/i18n/request.ts`).
- **New dependencies** were added for the PDF/image tools: `pdf-lib`,
  `pdfjs-dist`, `jspdf`, `mammoth`, `docx`, `tesseract.js`,
  `@imgly/background-removal`, `jszip`, `html2canvas`, `file-saver`,
  `qrcode`. All are in `package.json` already — `npm install` gets them.
- **Two pre-existing bugs** unrelated to this work were fixed along the way
  so `npm run build` actually completes: `admin/activity` and `admin/users`
  had TypeScript errors from a stale inferred query type, and
  `features/tools/actions.ts` had a JSON field type mismatch.
- `prisma/schema.prisma`'s `generator client` block now lists
  `binaryTargets = ["native", "debian-openssl-3.0.x", "linux-musl-openssl-3.0.x"]`
  so `prisma generate` produces a working engine on common Linux hosts
  (Vercel, Docker, most CI) in addition to your local machine — not just
  whatever OS happens to run `npm install` first.

**Verified in a Linux sandbox:** `npm run build` completes end-to-end —
TypeScript compiles clean, ESLint is clean, and all ~890 pages
(36 tools × 16 locales + marketing/auth/admin pages) generate successfully.
The only errors visible in that build log are `PrismaClientInitializationError`
lines from pages that query the database during static generation — those
happen only because the sandbox has no internet access to download a Linux
database engine binary, and the app is written to fail open (log the error,
render the page without that data) rather than crash. On your machine, once
`npm install` can reach the internet, `prisma generate` fetches the right
engine and those errors disappear.
