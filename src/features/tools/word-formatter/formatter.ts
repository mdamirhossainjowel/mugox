import {
  AlignmentType,
  Document,
  Footer,
  Header,
  HeadingLevel,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";
import type { ParsedBlock } from "./parser";
import type { FormatOptions } from "./types";

function mapAlignment(alignment: string) {
  switch (alignment) {
    case "center":
      return AlignmentType.CENTER;
    case "right":
      return AlignmentType.RIGHT;
    case "justify":
      return AlignmentType.JUSTIFIED;
    default:
      return AlignmentType.LEFT;
  }
}

function headingLevel(level: number) {
  switch (level) {
    case 1:
      return HeadingLevel.HEADING_1;
    case 2:
      return HeadingLevel.HEADING_2;
    default:
      return HeadingLevel.HEADING_3;
  }
}

const PAGE_SIZES: Record<FormatOptions["pageSize"], { width: number; height: number }> = {
  A4: { width: 11906, height: 16838 },
  LETTER: { width: 12240, height: 15840 },
  LEGAL: { width: 12240, height: 20160 },
};

export async function buildFormattedWord(blocks: ParsedBlock[], options: FormatOptions): Promise<Blob> {
  const children: (Paragraph | Table)[] = [];
  const spacing = {
    before: options.paragraphBefore * 20,
    after: options.paragraphAfter * 20,
    line: options.lineSpacing * 240,
  };

  for (const block of blocks) {
    if (block.type === "heading") {
      const size = block.level === 1 ? options.heading1 : block.level === 2 ? options.heading2 : options.heading3;
      children.push(
        new Paragraph({
          heading: headingLevel(block.level),
          alignment: mapAlignment(options.alignment),
          spacing,
          children: [new TextRun({ text: block.text, bold: options.boldHeading, font: options.fontFamily, size: size * 2 })],
        }),
      );
      continue;
    }

    if (block.type === "paragraph") {
      children.push(
        new Paragraph({
          alignment: mapAlignment(options.alignment),
          indent: { firstLine: options.firstLineIndent * 720 },
          spacing,
          children: [
            new TextRun({ text: block.text, font: options.fontFamily, italics: options.italicBody, size: options.bodySize * 2 }),
          ],
        }),
      );
      continue;
    }

    if (block.type === "list") {
      block.items.forEach((item, i) => {
        children.push(
          new Paragraph({
            bullet: block.ordered ? undefined : { level: 0 },
            spacing,
            children: [
              new TextRun({
                text: (block.ordered ? `${i + 1}. ` : "") + item,
                font: options.fontFamily,
                size: options.bodySize * 2,
              }),
            ],
          }),
        );
      });
      continue;
    }

    if (block.type === "table") {
      const rows = block.rows.map(
        (row) =>
          new TableRow({
            children: row.map(
              (cell) =>
                new TableCell({
                  children: [new Paragraph({ children: [new TextRun({ text: cell, font: options.fontFamily, size: options.bodySize * 2 })] })],
                }),
            ),
          }),
      );
      if (rows.length) children.push(new Table({ rows, width: { size: 100, type: WidthType.PERCENTAGE } }));
      continue;
    }

    if (block.type === "image" && block.src) {
      // Word-formatter re-flows text structure and typography; embedding
      // arbitrary source images (which may be non-JPEG/PNG data URIs from
      // mammoth) reliably needs decoding we don't want to risk failing the
      // whole export over, so images are intentionally not re-embedded.
      continue;
    }
  }

  const pageSize = PAGE_SIZES[options.pageSize];

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: pageSize.width, height: pageSize.height },
            margin: options.margin,
          },
        },
        headers: options.header
          ? {
              default: new Header({
                children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: options.header })] })],
              }),
            }
          : undefined,
        footers:
          options.footer || options.pageNumber
            ? {
                default: new Footer({
                  children: [
                    new Paragraph({
                      alignment: AlignmentType.CENTER,
                      children: [
                        new TextRun({ text: options.footer }),
                        ...(options.pageNumber
                          ? [new TextRun({ text: options.footer ? "  •  " : "" }), new TextRun({ children: [PageNumber.CURRENT] })]
                          : []),
                      ],
                    }),
                  ],
                }),
              }
            : undefined,
        children: children.length ? children : [new Paragraph({ text: "" })],
      },
    ],
  });

  return Packer.toBlob(doc);
}
