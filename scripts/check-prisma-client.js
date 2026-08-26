const { existsSync } = require("node:fs");
const { join } = require("node:path");

const isBuild = process.argv.includes("--build");
const generatedClientPath = join(__dirname, "..", "src", "generated", "prisma", "index.js");

if (!existsSync(generatedClientPath)) {
  const message = `
\x1b[33m⚠ Prisma client hasn't been generated yet.\x1b[0m

  This project's auth, database, and billing pages import a generated
  Prisma client at src/generated/prisma — it doesn't exist yet because
  it's produced by a build step, not checked into the repo.
${
  isBuild
    ? "\n  \x1b[31mThe production build WILL fail without it.\x1b[0m Run this first:"
    : "\n  The homepage and general UI work fine without it, but /login, /register,\n  /pricing's checkout button, and everything under /dashboard or /admin\n  will error until you run:"
}

    \x1b[36mnpx prisma generate\x1b[0m

  This needs a real network connection to Prisma's engine CDN — if you're
  behind a restrictive firewall/proxy and it fails, see the README's
  "Known trade-offs" section under Milestone 2.
`;
  console.error(message);
  if (isBuild) process.exit(1);
}
