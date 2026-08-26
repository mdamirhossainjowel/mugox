import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/logger";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toggleLanguageEnabled } from "@/features/admin/actions";

export default async function AdminLanguagesPage() {
  let languages: Awaited<ReturnType<typeof prisma.language.findMany>> = [];
  try {
    languages = await prisma.language.findMany({ orderBy: { code: "asc" } });
  } catch (error) {
    logger.error("Could not load languages list", { error });
  }

  return (
    <Card className="overflow-hidden">
      <table className="w-full text-sm">
        <thead className="border-b border-border bg-surface-raised/50 text-left text-ink-muted">
          <tr>
            <th className="px-4 py-3 font-medium">Language</th>
            <th className="px-4 py-3 font-medium">Code</th>
            <th className="px-4 py-3 font-medium">Direction</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {languages.length === 0 && (
            <tr>
              <td colSpan={5} className="px-4 py-6 text-center text-ink-faint">
                Run <code className="font-mono">npm run db:seed</code> to populate this list.
              </td>
            </tr>
          )}
          {languages.map((language) => (
            <tr key={language.code}>
              <td className="px-4 py-3 text-ink">{language.nativeName}</td>
              <td className="px-4 py-3 font-mono text-xs text-ink-faint">{language.code}</td>
              <td className="px-4 py-3 text-ink-muted">{language.rtl ? "RTL" : "LTR"}</td>
              <td className="px-4 py-3">
                <Badge variant={language.enabled ? "success" : "outline"}>
                  {language.enabled ? "Enabled" : "Disabled"}
                </Badge>
              </td>
              <td className="px-4 py-3 text-right">
                <form action={toggleLanguageEnabled}>
                  <input type="hidden" name="code" value={language.code} />
                  <button type="submit" className="text-xs text-accent hover:underline">
                    {language.enabled ? "Disable" : "Enable"}
                  </button>
                </form>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
