import { Document, Packer, Paragraph, TextRun, HeadingLevel } from "docx";
import { getPdfjs } from "@/lib/tools/pdfjs-client";

interface Run {
  text: string;
  bold: boolean;
}
type Block =
  | { type: "heading"; level: 1 | 2 | 3; runs: Run[] }
  | { type: "paragraph"; runs: Run[] }
  | { type: "list-item"; ordered: boolean; runs: Run[] };

interface RawLine {
  text: string;
  fontSize: number;
  bold: boolean;
  gapBefore: number;
  newPage: boolean;
}

const BULLET_RE = /^[-•*\u2022]\s+/;
const NUMBERED_RE = /^\d+[.)]\s+/;
type PdfTextItem = { str: string; transform: number[]; fontName?: string };

/**
 * Extracts text lines from every page of a PDF using pdf.js, grouping text
 * items into visual lines by y-position. This reproduces the document's
 * *content* — headings, paragraphs, and lists — not its exact pixel layout.
 */
async function extractLines(file: File): Promise<RawLine[]> {
  const pdfjsLib = await getPdfjs();
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

  const lines: RawLine[] = [];

  for (let p = 1; p <= pdf.numPages; p++) {
    const page = await pdf.getPage(p);
    const content = await page.getTextContent();

    type Item = { text: string; fontSize: number; bold: boolean; y: number };
    const rows = new Map<number, Item[]>();

    for (const raw of content.items as unknown[]) {
      const item = raw as Partial<PdfTextItem>;
      if (!item.str || !item.transform) continue;
      const transform = item.transform;
      const fontSize = Math.abs(transform[3]) || Math.abs(transform[0]) || 12;
      const bold = /bold/i.test(item.fontName || "");
      const y = Math.round(transform[5] / 3) * 3;
      const arr = rows.get(y) || [];
      arr.push({ text: item.str, fontSize, bold, y });
      rows.set(y, arr);
    }

    const sortedYs = Array.from(rows.keys()).sort((a, b) => b - a);
    let prevY: number | null = null;

    sortedYs.forEach((y, idx) => {
      const items = rows.get(y)!;
      const text = items
        .map((i) => i.text)
        .join("")
        .replace(/[ \t]+/g, " ")
        .trim();
      const fontSize = Math.max(...items.map((i) => i.fontSize));
      const bold = items.length > 0 && items.every((i) => i.bold);
      const gapBefore = prevY === null ? 0 : prevY - y;
      if (text) {
        lines.push({ text, fontSize, bold, gapBefore, newPage: idx === 0 && p > 1 });
      }
      prevY = y;
    });
  }

  return lines;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function buildBlocks(lines: RawLine[]): Block[] {
  if (lines.length === 0) return [];

  const bodyFontSize = median(lines.map((l) => l.fontSize)) || 12;
  const lineGap = median(lines.filter((l) => l.gapBefore > 0).map((l) => l.gapBefore)) || bodyFontSize * 1.2;
  const paragraphBreakThreshold = lineGap * 1.6;

  const blocks: Block[] = [];
  let current: Run[] | null = null;

  const flush = () => {
    if (current && current.length > 0) {
      blocks.push({ type: "paragraph", runs: current });
    }
    current = null;
  };

  for (const line of lines) {
    const isHeading = line.fontSize >= bodyFontSize * 1.25 && line.text.length < 90;
    const isBullet = BULLET_RE.test(line.text);
    const isNumbered = NUMBERED_RE.test(line.text);

    if (isHeading) {
      flush();
      const ratio = line.fontSize / bodyFontSize;
      const level: 1 | 2 | 3 = ratio >= 1.7 ? 1 : ratio >= 1.45 ? 2 : 3;
      blocks.push({ type: "heading", level, runs: [{ text: line.text, bold: true }] });
      continue;
    }

    if (isBullet || isNumbered) {
      flush();
      const cleaned = line.text.replace(BULLET_RE, "").replace(NUMBERED_RE, "");
      blocks.push({ type: "list-item", ordered: isNumbered, runs: [{ text: cleaned, bold: line.bold }] });
      continue;
    }

    const isNewParagraph = line.newPage || line.gapBefore > paragraphBreakThreshold || current === null;
    if (isNewParagraph) {
      flush();
      current = [{ text: line.text, bold: line.bold }];
    } else {
      current!.push({ text: " " + line.text, bold: line.bold });
    }
  }
  flush();

  return blocks;
}

function blocksToDocx(blocks: Block[]): Document {
  const children = blocks.map((block) => {
    if (block.type === "heading") {
      const headingLevel = block.level === 1 ? HeadingLevel.HEADING_1 : block.level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3;
      return new Paragraph({
        heading: headingLevel,
        spacing: { before: 240, after: 120 },
        children: block.runs.map((r) => new TextRun({ text: r.text, bold: true })),
      });
    }
    if (block.type === "list-item") {
      return new Paragraph({
        bullet: block.ordered ? undefined : { level: 0 },
        spacing: { after: 100 },
        children: block.runs.map((r) => new TextRun({ text: (block.ordered ? "• " : "") + r.text, bold: r.bold })),
      });
    }
    return new Paragraph({
      spacing: { after: 160 },
      children: block.runs.map((r) => new TextRun({ text: r.text, bold: r.bold })),
    });
  });

  return new Document({ sections: [{ properties: {}, children }] });
}

export async function pdfToWord(file: File): Promise<Blob> {
  const lines = await extractLines(file);
  if (lines.length === 0) {
    throw new Error("Couldn't find any readable text in this PDF — it may be a scanned or image-only document.");
  }
  const blocks = buildBlocks(lines);
  const doc = blocksToDocx(blocks);
  return Packer.toBlob(doc);
}
