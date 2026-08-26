import mammoth from "mammoth";

export type ParsedBlock =
  | { type: "heading"; level: 1 | 2 | 3; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; rows: string[][] }
  | { type: "image"; src: string };

export async function parseWordFile(arrayBuffer: ArrayBuffer): Promise<ParsedBlock[]> {
  const result = await mammoth.convertToHtml({ arrayBuffer });
  const doc = new DOMParser().parseFromString(result.value, "text/html");
  const blocks: ParsedBlock[] = [];

  Array.from(doc.body.children).forEach((node) => {
    const tag = node.tagName.toLowerCase();

    if (tag === "h1" || tag === "h2" || tag === "h3") {
      blocks.push({ type: "heading", level: Number(tag[1]) as 1 | 2 | 3, text: node.textContent?.trim() ?? "" });
      return;
    }

    if (tag === "p") {
      const text = node.textContent?.trim() ?? "";
      if (text.length) blocks.push({ type: "paragraph", text });
      return;
    }

    if (tag === "ul" || tag === "ol") {
      const items = Array.from(node.querySelectorAll("li")).map((li) => li.textContent?.trim() ?? "");
      blocks.push({ type: "list", ordered: tag === "ol", items });
      return;
    }

    if (tag === "table") {
      const rows: string[][] = [];
      node.querySelectorAll("tr").forEach((tr) => {
        const row: string[] = [];
        tr.querySelectorAll("td,th").forEach((cell) => row.push(cell.textContent?.trim() ?? ""));
        rows.push(row);
      });
      blocks.push({ type: "table", rows });
      return;
    }

    if (tag === "img") {
      blocks.push({ type: "image", src: node.getAttribute("src") ?? "" });
    }
  });

  return blocks;
}
