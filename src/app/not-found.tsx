import Link from "next/link";

export default function RootNotFound() {
  // Fallback for requests outside the [locale] tree (should be rare given
  // the middleware matcher). Kept dependency-free — no i18n provider exists
  // at this level, so this uses next/link directly rather than the
  // locale-aware wrapper.
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", padding: "4rem", textAlign: "center" }}>
        <h1>Page not found</h1>
        <Link href="/">Back home</Link>
      </body>
    </html>
  );
}
