import { LINK_PATTERN, parseInline, stripEmphasis } from "./description-markdown";

export type MarkdownFormat = "bold" | "italic" | "link" | "bulletList" | "numberedList";

/** Replace `from`..`to` with `text`, then select `selectionStart`..`selectionEnd`. */
export interface TextEdit {
  from: number;
  to: number;
  text: string;
  selectionStart: number;
  selectionEnd: number;
}

const LIST_PREFIX = /^\s*(?:[-*]|\d{1,9}[.)])\s+/;
const URL_PLACEHOLDER = "https://";

type Emphasis = "strong" | "em";

/** Whether one bold or italic span, possibly nested in the other, covers the whole text. */
function isWrapped(text: string, type: Emphasis): boolean {
  let nodes = parseInline(text);
  while (nodes.length === 1) {
    const [node] = nodes;
    if (node.type === type) return true;
    if (node.type !== "strong" && node.type !== "em") return false;
    nodes = node.children;
  }
  return false;
}

function wrap(text: string, type: Emphasis): string {
  const body = stripEmphasis(text, type);
  if (type === "strong") return `**${body}**`;
  // Next to another asterisk the italic marker would be read as part of a bold one.
  const marker = body.startsWith("*") || body.endsWith("*") ? "_" : "*";
  return marker + body + marker;
}

function trimSelection(value: string, start: number, end: number): [number, number] {
  const selected = value.slice(start, end);
  const from = start + (selected.length - selected.trimStart().length);
  return [from, from + selected.trim().length];
}

/** Takes in the markers right around the selection, as when only the word in `**word**` is selected. */
function includeMarkers(value: string, from: number, to: number): [number, number] {
  const before = /[*_]*$/.exec(value.slice(0, from))?.[0].length ?? 0;
  const after = /^[*_]*/.exec(value.slice(to))?.[0].length ?? 0;
  for (let size = Math.min(before, after); size > 0; size--) {
    const text = value.slice(from - size, to + size);
    if (isWrapped(text, "strong") || isWrapped(text, "em")) return [from - size, to + size];
  }
  return [from, to];
}

function emphasisEdit(value: string, start: number, end: number, type: Emphasis): TextEdit {
  if (value.slice(start, end).trim() === "") {
    const marker = type === "strong" ? "**" : "*";
    const caret = start + marker.length;
    return {
      from: start,
      to: start,
      text: marker + marker,
      selectionStart: caret,
      selectionEnd: caret,
    };
  }

  const [from, to] = includeMarkers(value, ...trimSelection(value, start, end));
  // Emphasis cannot span blank lines or list items, so each line gets its own.
  const lines = value
    .slice(from, to)
    .split("\n")
    .map((line) => {
      const prefix = LIST_PREFIX.exec(line)?.[0] ?? "";
      return { prefix, body: line.slice(prefix.length).trim() };
    });
  const remove = lines.every(({ body }) => body === "" || isWrapped(body, type));
  const text = lines
    .map(({ prefix, body }) => {
      if (body === "") return prefix;
      return prefix + (remove ? stripEmphasis(body, type) : wrap(body, type));
    })
    .join("\n");
  return { from, to, text, selectionStart: from, selectionEnd: from + text.length };
}

function linkEdit(value: string, start: number, end: number, placeholder: string): TextEdit {
  const [trimmedStart, to] = trimSelection(value, start, end);
  const prefix = LIST_PREFIX.exec(value.slice(trimmedStart, to))?.[0] ?? "";
  const from = trimmedStart + prefix.length;
  const selected = value.slice(from, to);

  const links = [...selected.matchAll(new RegExp(LINK_PATTERN, "g"))];
  if (links.length > 1) {
    // One link cannot hold several addresses, so the text stays as it is.
    return { from, to, text: selected, selectionStart: from, selectionEnd: to };
  }

  const isUrl = /^https?:\/\/\S+$/i.test(selected);
  const text = selected
    .replace(LINK_PATTERN, "$1")
    .split("\n")
    .map((line) => line.replace(LIST_PREFIX, ""))
    .join(" ")
    .replace(/[[\]]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const label = isUrl || text === "" ? placeholder : text;
  const url = isUrl ? selected : (links[0]?.[2] ?? URL_PLACEHOLDER);
  const labelStart = from + 1;
  const urlStart = labelStart + label.length + 2;
  return {
    from,
    to,
    text: `[${label}](${url})`,
    selectionStart: isUrl ? labelStart : urlStart,
    selectionEnd: isUrl ? labelStart + label.length : urlStart + url.length,
  };
}

function listEdit(value: string, start: number, end: number, ordered: boolean): TextEdit {
  const from = start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
  // A selection ending right after a line break does not include the next line.
  const lastChar = end > start && value[end - 1] === "\n" ? end - 1 : end;
  const lineEnd = value.indexOf("\n", lastChar);
  const to = lineEnd === -1 ? value.length : lineEnd;
  const lines = value.slice(from, to).split("\n");

  const ownPrefix = ordered ? /^\s*\d{1,9}[.)]\s+/ : /^\s*[-*]\s+/;
  const hasText = lines.some((line) => line.trim() !== "");
  const remove = hasText && lines.every((line) => line.trim() === "" || ownPrefix.test(line));
  let number = 0;
  const text = lines
    .map((line) => {
      if (hasText && line.trim() === "") return line;
      const body = line.replace(LIST_PREFIX, "");
      if (remove) return body;
      number++;
      return `${ordered ? `${number}.` : "-"} ${body}`;
    })
    .join("\n");
  const selectionEnd = from + text.length;
  return { from, to, text, selectionStart: start === end ? selectionEnd : from, selectionEnd };
}

/** The edit a toolbar button makes to the current selection. */
export function formatEdit(
  format: MarkdownFormat,
  value: string,
  start: number,
  end: number,
  linkPlaceholder: string,
): TextEdit {
  switch (format) {
    case "bold":
      return emphasisEdit(value, start, end, "strong");
    case "italic":
      return emphasisEdit(value, start, end, "em");
    case "link":
      return linkEdit(value, start, end, linkPlaceholder);
    case "bulletList":
      return listEdit(value, start, end, false);
    case "numberedList":
      return listEdit(value, start, end, true);
  }
}
