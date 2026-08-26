export type Alignment = "left" | "center" | "right" | "justify";

export interface MarginPreset {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface FormatOptions {
  fontFamily: string;
  bodySize: number;
  heading1: number;
  heading2: number;
  heading3: number;
  boldHeading: boolean;
  italicBody: boolean;
  alignment: Alignment;
  lineSpacing: number;
  paragraphBefore: number;
  paragraphAfter: number;
  firstLineIndent: number;
  pageSize: "A4" | "LETTER" | "LEGAL";
  margin: MarginPreset;
  header: string;
  footer: string;
  pageNumber: boolean;
}

export const FONT_OPTIONS = ["Calibri", "Arial", "Times New Roman", "Georgia", "Garamond", "Verdana"];

const NORMAL_MARGIN: MarginPreset = { top: 1440, right: 1440, bottom: 1440, left: 1440 };

export function defaultFormatOptions(): FormatOptions {
  return {
    fontFamily: "Calibri",
    bodySize: 11,
    heading1: 20,
    heading2: 16,
    heading3: 13,
    boldHeading: true,
    italicBody: false,
    alignment: "left",
    lineSpacing: 1.15,
    paragraphBefore: 0,
    paragraphAfter: 8,
    firstLineIndent: 0,
    pageSize: "A4",
    margin: NORMAL_MARGIN,
    header: "",
    footer: "",
    pageNumber: false,
  };
}
