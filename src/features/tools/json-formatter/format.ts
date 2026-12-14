/**
 * A strict JSON (RFC 8259) parser and formatter written for a *formatting*
 * tool, which has two jobs `JSON.parse` + `JSON.stringify` do badly:
 *
 * 1. Never change the data. Round-tripping through JavaScript rounds large
 *    integers (12345678901234567890 becomes 12345678901234567000), rewrites
 *    1.0 as 1 and silently drops duplicate keys. Here numbers and strings are
 *    kept as the exact text the user wrote; only whitespace changes.
 * 2. Report errors a person can act on: a code (translated in the UI), the
 *    line and column, and the offending spot, instead of the browser's
 *    "Unexpected token } in JSON at position 25".
 */

export type JsonErrorCode =
  | "unexpectedEnd"
  | "unexpectedChar"
  | "trailingComma"
  | "singleQuote"
  | "smartQuote"
  | "unquotedKey"
  | "missingComma"
  | "missingColon"
  | "invalidNumber"
  | "invalidLiteral"
  | "invalidEscape"
  | "controlChar"
  | "comment"
  | "extraData"
  | "weirdSpace"
  | "tooDeep";

export const MAX_DEPTH = 1000;

export interface JsonError {
  code: JsonErrorCode;
  /** Index in the input of the character the error points at. */
  index: number;
  line: number;
  column: number;
  /** Values for the message placeholders. */
  params: { line: number; column: number; char?: string; word?: string; code?: string; max?: number };
  /** The offending line (shortened) and the caret offset inside it, for display. */
  snippet?: { text: string; caret: number };
}

type JsonNode =
  | { t: "obj"; members: { key: string; value: JsonNode }[] }
  | { t: "arr"; items: JsonNode[] }
  | { t: "raw"; text: string };

export type ParseResult = { ok: true; root: JsonNode } | { ok: false; error: JsonError };

class Failure {
  constructor(
    public code: JsonErrorCode,
    public index: number,
    public extra: { char?: string; word?: string; code?: string } = {},
  ) {}
}

const SMART_QUOTES = new Set(["\u201C", "\u201D", "\u201E", "\u201F", "\u2018", "\u2019", "\u201A", "\u201B"]);
/** Invisible or non-ASCII spaces that web pages and word processors love to leave in copied text. */
const ODD_SPACES = /[\u00A0\u1680\u2000-\u200B\u2028\u2029\u202F\u205F\u3000\uFEFF]/;
const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;

function codeOf(char: string): string {
  return "U+" + (char.codePointAt(0) ?? 0).toString(16).toUpperCase().padStart(4, "0");
}

function parseTokens(text: string): JsonNode {
  let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; // a leading byte-order mark is harmless
  const n = text.length;

  /** Throws the most helpful error for a character that cannot start or follow anything here. */
  function unexpected(at: number): never {
    const ch = text[at];
    if (ch === "'") throw new Failure("singleQuote", at);
    if (SMART_QUOTES.has(ch)) throw new Failure("smartQuote", at);
    if (ch === "/" && (text[at + 1] === "/" || text[at + 1] === "*")) throw new Failure("comment", at);
    if (ch === "#") throw new Failure("comment", at);
    if (ODD_SPACES.test(ch)) throw new Failure("weirdSpace", at, { code: codeOf(ch) });
    throw new Failure("unexpectedChar", at, { char: ch });
  }

  function skipWhitespace() {
    while (i < n) {
      const c = text.charCodeAt(i);
      if (c === 0x20 || c === 0x0a || c === 0x0d || c === 0x09) i++;
      else break;
    }
  }

  function parseString(): string {
    const start = i;
    i++; // opening quote
    while (i < n) {
      const c = text.charCodeAt(i);
      if (c === 0x22) {
        i++;
        return text.slice(start, i);
      }
      if (c < 0x20) throw new Failure("controlChar", i);
      if (c === 0x5c) {
        const esc = text[i + 1];
        if (esc === undefined) throw new Failure("unexpectedEnd", n);
        if (esc === "u") {
          if (!/^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))) throw new Failure("invalidEscape", i);
          i += 6;
        } else if ('"\\/bfnrt'.includes(esc)) {
          i += 2;
        } else {
          throw new Failure("invalidEscape", i);
        }
        continue;
      }
      i++;
    }
    throw new Failure("unexpectedEnd", n);
  }

  function parseNumber(): string {
    const start = i;
    NUMBER.lastIndex = i;
    const match = NUMBER.exec(text);
    if (!match) throw new Failure("invalidNumber", start);
    i += match[0].length;
    // "007", "1.5.3" and "12abc" match a valid prefix; the leftover characters make them invalid.
    if (i < n && /[0-9.+\-eE_a-zA-Z]/.test(text[i])) throw new Failure("invalidNumber", start);
    return match[0];
  }

  function parseValue(depth: number): JsonNode {
    if (i >= n) throw new Failure("unexpectedEnd", n);
    const c = text[i];
    // MAX_DEPTH levels of nesting are allowed; the next container is one too many.
    if (depth >= MAX_DEPTH && (c === "{" || c === "[")) throw new Failure("tooDeep", i);

    if (c === "{") return parseObject(depth);
    if (c === "[") return parseArray(depth);
    if (c === '"') return { t: "raw", text: parseString() };
    if (c === "-" || (c >= "0" && c <= "9")) return { t: "raw", text: parseNumber() };
    if (c === "+" || c === ".") throw new Failure("invalidNumber", i);

    if (/[A-Za-z_$]/.test(c)) {
      const start = i;
      while (i < n && /[A-Za-z0-9_$]/.test(text[i])) i++;
      const word = text.slice(start, i);
      if (word === "true" || word === "false" || word === "null") return { t: "raw", text: word };
      throw new Failure("invalidLiteral", start, { word });
    }
    return unexpected(i);
  }

  function parseObject(depth: number): JsonNode {
    i++; // {
    const members: { key: string; value: JsonNode }[] = [];
    skipWhitespace();
    if (text[i] === "}") {
      i++;
      return { t: "obj", members };
    }
    for (;;) {
      skipWhitespace();
      if (i >= n) throw new Failure("unexpectedEnd", n);
      if (text[i] !== '"') {
        if (/[A-Za-z_$0-9]/.test(text[i])) throw new Failure("unquotedKey", i);
        unexpected(i);
      }
      const key = parseString();
      skipWhitespace();
      if (i >= n) throw new Failure("unexpectedEnd", n);
      if (text[i] !== ":") throw new Failure("missingColon", i);
      i++;
      skipWhitespace();
      const value = parseValue(depth + 1);
      members.push({ key, value });
      skipWhitespace();
      if (i >= n) throw new Failure("unexpectedEnd", n);
      const c = text[i];
      if (c === ",") {
        const commaAt = i;
        i++;
        skipWhitespace();
        if (text[i] === "}") throw new Failure("trailingComma", commaAt);
        continue;
      }
      if (c === "}") {
        i++;
        return { t: "obj", members };
      }
      if (/["{\[\-0-9A-Za-z]/.test(c)) throw new Failure("missingComma", i);
      unexpected(i);
    }
  }

  function parseArray(depth: number): JsonNode {
    i++; // [
    const items: JsonNode[] = [];
    skipWhitespace();
    if (text[i] === "]") {
      i++;
      return { t: "arr", items };
    }
    for (;;) {
      skipWhitespace();
      items.push(parseValue(depth + 1));
      skipWhitespace();
      if (i >= n) throw new Failure("unexpectedEnd", n);
      const c = text[i];
      if (c === ",") {
        const commaAt = i;
        i++;
        skipWhitespace();
        if (text[i] === "]") throw new Failure("trailingComma", commaAt);
        continue;
      }
      if (c === "]") {
        i++;
        return { t: "arr", items };
      }
      if (/["{\[\-0-9A-Za-z]/.test(c)) throw new Failure("missingComma", i);
      unexpected(i);
    }
  }

  skipWhitespace();
  const root = parseValue(0);
  skipWhitespace();
  if (i < n) {
    // A trailing comment or special space deserves its own, more helpful message than "extra text".
    const ch = text[i];
    if (ch === "#" || ODD_SPACES.test(ch) || (ch === "/" && (text[i + 1] === "/" || text[i + 1] === "*"))) unexpected(i);
    throw new Failure("extraData", i);
  }
  return root;
}

function describe(text: string, f: Failure): JsonError {
  const index = Math.min(f.index, text.length);
  const before = text.slice(0, index);
  const line = before.split("\n").length;
  const lineStart = before.lastIndexOf("\n") + 1;
  const column = index - lineStart + 1;

  // Show the offending line, trimmed to a window around the error so a minified
  // one-line file does not produce a 50,000-character message.
  let lineEnd = text.indexOf("\n", index);
  if (lineEnd === -1) lineEnd = text.length;
  const fullLine = text.slice(lineStart, lineEnd).replace(/\r$/, "");
  const WINDOW = 40;
  const from = Math.max(0, column - 1 - WINDOW);
  const to = Math.min(fullLine.length, column - 1 + WINDOW);
  const shown = (from > 0 ? "…" : "") + fullLine.slice(from, to) + (to < fullLine.length ? "…" : "");
  const caret = (from > 0 ? 1 : 0) + (column - 1 - from);

  return {
    code: f.code,
    index,
    line,
    column,
    params: { line, column, max: MAX_DEPTH, ...f.extra },
    snippet: { text: shown.replace(/\t/g, " "), caret },
  };
}

export function parseJson(text: string): ParseResult {
  try {
    return { ok: true, root: parseTokens(text) };
  } catch (error) {
    if (error instanceof Failure) return { ok: false, error: describe(text, error) };
    // The only other failure is running out of stack on absurdly nested input.
    return { ok: false, error: describe(text, new Failure("tooDeep", 0)) };
  }
}

export interface FormatOptions {
  /** `null` minifies; otherwise the string used for one level of indentation. */
  indent: string | null;
  sortKeys: boolean;
}

export function formatJson(root: JsonNode, { indent, sortKeys }: FormatOptions): string {
  const out: string[] = [];
  const decoded = new Map<string, string>();
  const keyValue = (raw: string) => {
    let v = decoded.get(raw);
    if (v === undefined) {
      v = JSON.parse(raw) as string; // already validated, so this cannot throw
      decoded.set(raw, v);
    }
    return v;
  };

  function write(node: JsonNode, level: number) {
    if (node.t === "raw") {
      out.push(node.text);
      return;
    }
    const pad = indent === null ? "" : "\n" + indent.repeat(level + 1);
    const closePad = indent === null ? "" : "\n" + indent.repeat(level);

    if (node.t === "arr") {
      if (node.items.length === 0) return void out.push("[]");
      out.push("[");
      node.items.forEach((item, idx) => {
        out.push(idx === 0 ? pad : "," + pad);
        write(item, level + 1);
      });
      out.push(closePad, "]");
      return;
    }

    if (node.members.length === 0) return void out.push("{}");
    const members = sortKeys
      ? [...node.members].sort((a, b) => {
          const ka = keyValue(a.key);
          const kb = keyValue(b.key);
          return ka < kb ? -1 : ka > kb ? 1 : 0;
        })
      : node.members;
    out.push("{");
    members.forEach((member, idx) => {
      out.push(idx === 0 ? pad : "," + pad);
      out.push(member.key, indent === null ? ":" : ": ");
      write(member.value, level + 1);
    });
    out.push(closePad, "}");
  }

  write(root, 0);
  return out.join("");
}

/** Convenience for callers and tests: parse + format in one step. */
export function prettifyJson(input: string, indent = "  ", sortKeys = false): string {
  const result = parseJson(input);
  if (!result.ok) throw new Error(result.error.code);
  return formatJson(result.root, { indent, sortKeys });
}

export function minifyJson(input: string, sortKeys = false): string {
  const result = parseJson(input);
  if (!result.ok) throw new Error(result.error.code);
  return formatJson(result.root, { indent: null, sortKeys });
}
