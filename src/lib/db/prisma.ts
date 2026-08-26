import { PrismaClient } from "@/generated/prisma";
import { PrismaNeon } from "@prisma/adapter-neon";
import { neonConfig } from "@neondatabase/serverless";
import ws from "ws";
import { env } from "@/config/env";

// Neon's serverless driver uses WebSockets under Node.js (Edge/browser
// environments have a native WebSocket already and don't need this).
if (typeof WebSocket === "undefined") {
  neonConfig.webSocketConstructor = ws;
}

/**
 * Database Layer
 * Prisma ORM 7's Rust-free client (WASM query compiler) over the Neon
 * serverless driver adapter — works on the Edge runtime and in serverless
 * functions without shipping a native engine binary.
 *
 * Cached on `globalThis` in development so Next's hot-reload doesn't spin
 * up a fresh connection pool on every file save.
 */

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

function createPrismaClient() {
  if (!env.DATABASE_URL) {
    // Foundation phase: DB isn't provisioned yet. Fail loudly and only at
    // the point of actual use, not at import time, so the rest of the app
    // (marketing pages, etc.) keeps working without a DATABASE_URL set.
    return new Proxy({} as PrismaClient, {
      get() {
        throw new Error(
          "DATABASE_URL is not set. Configure it in .env.local to use the database layer (see .env.example).",
        );
      },
    });
  }

  const adapter = new PrismaNeon({ connectionString: env.DATABASE_URL });
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
