export interface DedupeOptions {
  caseSensitive: boolean;
  trimWhitespace: boolean;
  removeEmpty: boolean;
}

export interface DedupeResult {
  output: string;
  removed: number;
  total: number;
  unique: number;
}

export function dedupeLines(text: string, opts: DedupeOptions): DedupeResult {
  const lines = text.split("\n");
  const seen = new Set<string>();
  const result: string[] = [];
  let removed = 0;

  for (const rawLine of lines) {
    const line = opts.trimWhitespace ? rawLine.trim() : rawLine;
    if (opts.removeEmpty && line.trim() === "") {
      removed++;
      continue;
    }
    const key = opts.caseSensitive ? line : line.toLowerCase();
    if (seen.has(key)) {
      removed++;
      continue;
    }
    seen.add(key);
    result.push(line);
  }

  return { output: result.join("\n"), removed, total: lines.length, unique: result.length };
}
