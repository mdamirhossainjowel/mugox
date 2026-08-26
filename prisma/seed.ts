import { PrismaClient } from "../src/generated/prisma";
import { PrismaNeon } from "@prisma/adapter-neon";

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

// Mirrors src/i18n/routing.ts — kept as plain data here (rather than
// importing that file) so this script has no dependency on the Next.js
// app's module graph and can run standalone via `npm run db:seed`.
const languages = [
  { code: "en", name: "English", nativeName: "English", rtl: false },
  { code: "es", name: "Spanish", nativeName: "Español", rtl: false },
  { code: "fr", name: "French", nativeName: "Français", rtl: false },
  { code: "de", name: "German", nativeName: "Deutsch", rtl: false },
  { code: "pt", name: "Portuguese", nativeName: "Português", rtl: false },
  { code: "ar", name: "Arabic", nativeName: "العربية", rtl: true },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", rtl: false },
  { code: "zh", name: "Chinese", nativeName: "中文", rtl: false },
  { code: "ja", name: "Japanese", nativeName: "日本語", rtl: false },
  { code: "ko", name: "Korean", nativeName: "한국어", rtl: false },
  { code: "ru", name: "Russian", nativeName: "Русский", rtl: false },
  { code: "bn", name: "Bengali", nativeName: "বাংলা", rtl: false },
  { code: "id", name: "Indonesian", nativeName: "Bahasa Indonesia", rtl: false },
  { code: "it", name: "Italian", nativeName: "Italiano", rtl: false },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", rtl: false },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", rtl: false },
];

// Mirrors src/config/tools.config.ts — kept as plain data for the same
// reason as `languages` above (no dependency on the Next.js app graph).
const seedTools = [
  {
    slug: "image-compressor",
    name: "Image Compressor",
    category: "image" as const,
    description: "Compress JPG, PNG, and WebP images in the browser — no upload required.",
    icon: "ImageDown",
    isPremium: false,
  },
];

async function main() {
  for (const language of languages) {
    await prisma.language.upsert({
      where: { code: language.code },
      create: language,
      update: language,
    });
  }
  console.log(`Seeded ${languages.length} languages.`);

  for (const tool of seedTools) {
    await prisma.tool.upsert({
      where: { slug: tool.slug },
      create: tool,
      update: tool,
    });
  }
  console.log(`Seeded ${seedTools.length} tools.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
