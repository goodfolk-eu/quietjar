export type Inline =
  | { type: "text"; value: string }
  | { type: "strong" | "em"; children: Inline[] }
  | { type: "link"; href: string; children: Inline[] };

export type Block =
  | { type: "paragraph"; children: Inline[] }
  | { type: "list"; ordered: boolean; start: number; items: Inline[][] };

const LIST_ITEM = /^\s*(?:[-*]|(\d{1,9})[.)])\s+(\S.*)$/;
/** `[label](url)` with an optional title. A leading `!` makes it an image, which stays as typed. */
export const LINK_PATTERN = /!?\[([^[\]]+)\]\(\s*((?:[^\s()]|\([^\s()]*\))+)(?:\s+"[^"]*")?\s*\)/;
const LINK = new RegExp(LINK_PATTERN, "y");
const BARE_URL = /https?:\/\/[^\s<>"“”„‘’«»‹›…]+/iy;
const TRAILING_PUNCTUATION = /[.,;:!?'"*_~\]}]/;
const LETTER_OR_DIGIT = /[\p{L}\p{N}]/u;

function matchAt(pattern: RegExp, text: string, index: number): RegExpExecArray | null {
  pattern.lastIndex = index;
  return pattern.exec(text);
}

function safeHref(url: string): string | null {
  if (!/^https?:\/\//i.test(url)) return null;
  try {
    return new URL(url).href;
  } catch {
    return null;
  }
}

function isWordChar(char: string | undefined): boolean {
  return char !== undefined && LETTER_OR_DIGIT.test(char);
}

function isSpace(char: string | undefined): boolean {
  return char === undefined || /\s/.test(char);
}

/** Drops the punctuation of the sentence around a URL, but keeps balanced parentheses. */
function trimUrl(url: string): string {
  let open = url.split("(").length - 1;
  let close = url.split(")").length - 1;
  let end = url.length;
  while (end > 0) {
    const last = url[end - 1];
    if (last === ")" && close > open) close--;
    else if (!TRAILING_PUNCTUATION.test(last)) break;
    end--;
    if (last === "(") open--;
  }
  return url.slice(0, end);
}

function bareUrlAt(text: string, index: number): string | null {
  if (isWordChar(text[index - 1])) return null;
  const match = matchAt(BARE_URL, text, index);
  return match && trimUrl(match[0]);
}

function runLength(text: string, index: number): number {
  let end = index;
  while (text[end] === text[index]) end++;
  return end - index;
}

/** Where the closing marker starts, looking past links so their URLs cannot close it. */
function findClose(text: string, char: string, size: number): number {
  let index = 0;
  while (index < text.length) {
    const skipped = matchAt(LINK, text, index)?.[0] ?? bareUrlAt(text, index);
    if (skipped) {
      index += skipped.length;
      continue;
    }
    if (text[index] !== char) {
      index++;
      continue;
    }
    const run = runLength(text, index);
    const closes =
      (run === size || run === 3) &&
      !isSpace(text[index - 1]) &&
      !(char === "_" && isWordChar(text[index + run]));
    if (closes) return index + run - size;
    index += run;
  }
  return -1;
}

function emphasisAt(
  text: string,
  index: number,
  insideLink: boolean,
): { node: Inline; length: number } | null {
  const char = text[index];
  const run = runLength(text, index);
  if (run > 3 || isSpace(text[index + run])) return null;
  if (text[index - 1] === "\\" || (char === "_" && isWordChar(text[index - 1]))) return null;
  for (const size of [2, 1]) {
    if (run !== size && run !== 3) continue;
    const rest = text.slice(index + size);
    const close = findClose(rest, char, size);
    if (close <= 0) continue;
    return {
      node: {
        type: size === 2 ? "strong" : "em",
        children: parseInline(rest.slice(0, close), insideLink),
      },
      length: close + size * 2,
    };
  }
  return null;
}

/** Removes every bold or italic marker of one type, and leaves links and the other type alone. */
export function stripEmphasis(text: string, type: "strong" | "em"): string {
  let result = "";
  let index = 0;
  while (index < text.length) {
    const skipped = matchAt(LINK, text, index)?.[0] ?? bareUrlAt(text, index);
    if (skipped) {
      result += skipped;
      index += skipped.length;
      continue;
    }
    if (text[index] !== "*" && text[index] !== "_") {
      result += text[index];
      index++;
      continue;
    }
    const emphasis = emphasisAt(text, index, false);
    if (!emphasis) {
      const run = runLength(text, index);
      result += text.slice(index, index + run);
      index += run;
      continue;
    }
    const end = index + emphasis.length;
    const size = emphasis.node.type === "strong" ? 2 : 1;
    const marker = emphasis.node.type === type ? "" : text.slice(index, index + size);
    result += marker + stripEmphasis(text.slice(index + size, end - size), type) + marker;
    index = end;
  }
  return result;
}

export function parseInline(text: string, insideLink = false): Inline[] {
  const nodes: Inline[] = [];
  let plain = "";
  let index = 0;

  function push(node: Inline): void {
    if (plain) nodes.push({ type: "text", value: plain });
    plain = "";
    nodes.push(node);
  }

  while (index < text.length) {
    const char = text[index];

    const link = insideLink ? null : matchAt(LINK, text, index);
    if (link) {
      const href = char === "!" ? null : safeHref(link[2]);
      if (href) push({ type: "link", href, children: parseInline(link[1], true) });
      else plain += link[0];
      index += link[0].length;
      continue;
    }

    const url = insideLink ? null : bareUrlAt(text, index);
    if (url) {
      const href = safeHref(url);
      if (href) push({ type: "link", href, children: [{ type: "text", value: url }] });
      else plain += url;
      index += url.length;
      continue;
    }

    if (char === "*" || char === "_") {
      const emphasis = emphasisAt(text, index, insideLink);
      if (emphasis) {
        push(emphasis.node);
        index += emphasis.length;
      } else {
        const run = runLength(text, index);
        plain += text.slice(index, index + run);
        index += run;
      }
      continue;
    }

    plain += char;
    index++;
  }

  if (plain) nodes.push({ type: "text", value: plain });
  return nodes;
}

type RawBlock =
  | { type: "paragraph"; lines: string[] }
  | { type: "list"; ordered: boolean; start: number; items: string[] };

function splitBlocks(source: string): RawBlock[] {
  const blocks: RawBlock[] = [];
  let afterBlank = true;

  for (const line of source.split(/\r\n?|\n/)) {
    if (line.trim() === "") {
      afterBlank = true;
      continue;
    }
    const last = blocks.at(-1);
    const item = LIST_ITEM.exec(line);
    const ordered = item?.[1] !== undefined;
    const start = Number(item?.[1] ?? 1);
    const continuesList = last?.type === "list" && last.ordered;
    // Right after other text only "1." may start a numbered list, so a line
    // that happens to start with a year does not turn into one.
    const isText =
      !item || (ordered && start !== 1 && last !== undefined && !continuesList && !afterBlank);

    if (!isText) {
      if (last?.type === "list" && last.ordered === ordered) last.items.push(item[2]);
      else blocks.push({ type: "list", ordered, start, items: [item[2]] });
    } else if (last?.type === "list" && !afterBlank && /^\s/.test(line)) {
      last.items[last.items.length - 1] += `\n${line.trim()}`;
    } else if (last?.type === "paragraph" && !afterBlank) {
      last.lines.push(line);
    } else {
      blocks.push({ type: "paragraph", lines: [line] });
    }
    afterBlank = false;
  }
  return blocks;
}

/**
 * Parses the Markdown subset hosted page descriptions support: links, bold,
 * italic and flat lists. Unlike standard Markdown, single line breaks are kept.
 * Anything outside the subset stays as typed.
 */
export function parseDescription(source: string): Block[] {
  return splitBlocks(source).map((block) => {
    if (block.type === "paragraph") {
      return { type: "paragraph", children: parseInline(block.lines.join("\n")) };
    }
    return { ...block, items: block.items.map((item) => parseInline(item)) };
  });
}

function appendInline(parent: HTMLElement, nodes: Inline[]): void {
  for (const node of nodes) {
    if (node.type === "text") {
      parent.append(node.value);
      continue;
    }
    const element = document.createElement(node.type === "link" ? "a" : node.type);
    if (node.type === "link") {
      element.setAttribute("href", node.href);
      element.setAttribute("target", "_blank");
      element.setAttribute("rel", "nofollow ugc noopener");
    }
    appendInline(element, node.children);
    parent.append(element);
  }
}

/** Builds the description as DOM nodes, so creator input is never parsed as HTML. */
export function renderDescription(source: string): DocumentFragment {
  const fragment = document.createDocumentFragment();
  for (const block of parseDescription(source)) {
    if (block.type === "paragraph") {
      const paragraph = document.createElement("p");
      appendInline(paragraph, block.children);
      fragment.append(paragraph);
      continue;
    }
    const list = document.createElement(block.ordered ? "ol" : "ul");
    if (block.ordered && block.start !== 1) list.setAttribute("start", String(block.start));
    for (const item of block.items) {
      const entry = document.createElement("li");
      appendInline(entry, item);
      list.append(entry);
    }
    fragment.append(list);
  }
  return fragment;
}
