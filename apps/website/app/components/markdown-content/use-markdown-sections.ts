export type MarkdownBlock =
  | { kind: "image"; alt: string; key: string }
  | { kind: "heading"; level: number; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "ordered-list"; start: number; items: string[] }
  | { kind: "quote"; lines: string[] }
  | { kind: "table"; headers: string[]; rows: string[][] };

interface MarkdownSection {
  key: string;
  blocks: MarkdownBlock[];
}

export default function useMarkdownSections(content: string) {
  return groupBlocks(parseMarkdown(content));
}

export const cleanInlineText = (text: string) =>
  text
    .replace(/\\([*_])/g, "$1")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function collectRun({
  lines,
  start,
  isInRun,
}: {
  lines: string[];
  start: number;
  isInRun: (line: string) => boolean;
}) {
  const run: string[] = [];

  for (const line of lines.slice(start)) {
    if (!isInRun(line)) break;
    run.push(line);
  }

  return run;
}

function groupBlocks(blocks: MarkdownBlock[]): MarkdownSection[] {
  const sections: MarkdownSection[] = [];

  for (const block of blocks) {
    const current = sections.at(-1);
    if (
      current &&
      !current.blocks.every((item) => item.kind === "image") &&
      !(block.kind === "heading" && current.blocks.some((item) => item.kind !== "heading"))
    )
      current.blocks.push(block);
    else sections.push({ key: `section-${sections.length}`, blocks: [block] });
  }

  return sections;
}

const isBlockBreak = (line: string) =>
  !line ||
  line === "---" ||
  /^#{2,5}\s+/.test(line) ||
  isImageLine(line) ||
  isListLine(line) ||
  isOrderedListLine(line) ||
  isQuoteLine(line) ||
  isTableLine(line);

const isImageLine = (line: string) => /^!\[[^\]]*\]\([^)\s]+\)$/.test(line);

const isListLine = (line: string) => /^[-*+]\s+\S/.test(line);

const isOrderedListLine = (line: string) => /^\d{1,9}[.)]\s+\S/.test(line);

const isQuoteLine = (line: string) => line.startsWith(">");

const isTableLine = (line: string) => line.startsWith("|") && line.endsWith("|");

function parseMarkdown(content: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  const lines = content.split("\n").map((line) => line.trim());
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";

    if (!line || line === "---") {
      index += 1;
      continue;
    }

    const heading = line.match(/^(#{2,5})\s+(.+)$/);
    if (heading?.[1] && heading[2]) {
      blocks.push({ kind: "heading", level: heading[1].length, text: cleanInlineText(heading[2]) });
      index += 1;
      continue;
    }

    const image = line.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (image?.[2]) {
      blocks.push({ kind: "image", alt: cleanInlineText(image[1] ?? ""), key: image[2] });
      index += 1;
      continue;
    }

    if (isQuoteLine(line)) {
      const run = collectRun({ lines, start: index, isInRun: isQuoteLine });
      index += run.length;
      blocks.push({
        kind: "quote",
        lines: run.map((item) => cleanInlineText(item.replace(/^>\s?/, ""))),
      });
      continue;
    }

    if (isTableLine(line)) {
      const run = collectRun({ lines, start: index, isInRun: isTableLine });
      index += run.length;
      const table = parseTable(run);
      if (table) blocks.push(table);
      continue;
    }

    if (isOrderedListLine(line)) {
      const run = collectRun({ lines, start: index, isInRun: isOrderedListLine });
      index += run.length;
      blocks.push({
        kind: "ordered-list",
        start: Number.parseInt(line, 10),
        items: run.map((item) => cleanInlineText(item.replace(/^\d{1,9}[.)]\s+/, ""))),
      });
      continue;
    }

    if (isListLine(line)) {
      const run = collectRun({ lines, start: index, isInRun: isListLine });
      index += run.length;
      blocks.push({
        kind: "list",
        items: run.map((item) => cleanInlineText(item.replace(/^[-*+]\s+/, ""))),
      });
      continue;
    }

    const run = collectRun({ lines, start: index, isInRun: (current) => !isBlockBreak(current) });
    index += run.length;
    const paragraph = cleanInlineText(run.join(" "));
    if (paragraph) blocks.push({ kind: "paragraph", text: paragraph });
  }

  return blocks;
}

function parseTable(lines: string[]): MarkdownBlock | null {
  const rows = lines.map((line) =>
    line
      .replace(/^\|/, "")
      .replace(/\|$/, "")
      .split("|")
      .map((cell) => cleanInlineText(cell.trim())),
  );

  if (rows.length < 2) return null;

  const isSeparatorRow = (row: string[]) =>
    row.length > 0 && row.every((cell) => /^:?-{3,}:?$/.test(cell));

  const separatorIndex = rows.findIndex(isSeparatorRow);
  const nonEmpty = (row: string[]) => row.some(Boolean);

  let headers: string[];
  let body: string[][];

  if (separatorIndex >= 0) {
    const beforeSeparator = separatorIndex > 0 ? (rows[separatorIndex - 1] ?? []) : [];
    const afterSeparator = rows.slice(separatorIndex + 1).filter(nonEmpty);

    if (beforeSeparator.some(Boolean)) {
      headers = beforeSeparator;
      body = afterSeparator;
    } else if (afterSeparator[0]) {
      headers = afterSeparator[0];
      body = afterSeparator.slice(1);
    } else {
      return null;
    }
  } else {
    const dataRows = rows.filter(nonEmpty);
    if (dataRows.length < 2) return null;
    headers = dataRows[0] ?? [];
    body = dataRows.slice(1);
  }

  if (!headers.some(Boolean) || body.length === 0) return null;

  return { kind: "table", headers, rows: body };
}
