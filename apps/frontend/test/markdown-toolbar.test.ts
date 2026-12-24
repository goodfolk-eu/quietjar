import { describe, expect, test } from "bun:test";
import { formatEdit, type MarkdownFormat } from "../src/lib/markdown-toolbar";

/** Applies a format to text where `|` marks the selection, and marks the new one the same way. */
function apply(format: MarkdownFormat, marked: string): string {
  const [before, second, third] = marked.split("|");
  const selected = third === undefined ? "" : second;
  const value = before + selected + (third ?? second);
  const start = before.length;
  const edit = formatEdit(format, value, start, start + selected.length, "text");
  const next = value.slice(0, edit.from) + edit.text + value.slice(edit.to);
  const { selectionStart, selectionEnd } = edit;
  if (selectionStart === selectionEnd) {
    return `${next.slice(0, selectionStart)}|${next.slice(selectionStart)}`;
  }
  return `${next.slice(0, selectionStart)}|${next.slice(selectionStart, selectionEnd)}|${next.slice(selectionEnd)}`;
}

describe("bold and italic", () => {
  test("wrap the selection without its outer spaces, and unwrap it again", () => {
    expect(apply("bold", "a |word |b")).toBe("a |**word**| b");
    expect(apply("bold", "a |**word**| b")).toBe("a |word| b");
    expect(apply("italic", "|word|")).toBe("|*word*|");
    expect(apply("italic", "|*word*|")).toBe("|word|");
  });

  test("combine instead of undoing each other", () => {
    expect(apply("italic", "|**word**|")).toBe("|_**word**_|");
    expect(apply("bold", "|_**word**_|")).toBe("|_word_|");
    expect(apply("italic", "|***word***|")).toBe("|**word**|");
    expect(apply("bold", "|***word***|")).toBe("|*word*|");
  });

  test("merge a selection with several formatted parts", () => {
    expect(apply("bold", "|**a** and **b**|")).toBe("|**a and b**|");
    expect(apply("italic", "|*a* and *b*|")).toBe("|*a and b*|");
    expect(apply("italic", "|**a** and **b**|")).toBe("|_**a** and **b**_|");
  });

  test("find the markers just outside the selection", () => {
    expect(apply("bold", "a **|word|** b")).toBe("a |word| b");
    expect(apply("italic", "a *|word|* b")).toBe("a |word| b");
    expect(apply("bold", "a *|word|* b")).toBe("a |***word***| b");
  });

  test("recognize underscores", () => {
    expect(apply("italic", "|_word_|")).toBe("|word|");
    expect(apply("bold", "__|word|__")).toBe("|word|");
  });

  test("put the caret between the markers without a selection", () => {
    expect(apply("bold", "a |")).toBe("a **|**");
  });

  test("wrap each line of a list on its own", () => {
    expect(apply("bold", "|- one\n\n- two|")).toBe("|- **one**\n\n- **two**|");
  });
});

describe("link", () => {
  test("selects the address to fill in", () => {
    expect(apply("link", "see |our costs|")).toBe("see [our costs](|https://|)");
    expect(apply("link", "|")).toBe("[text](|https://|)");
  });

  test("keeps the spaces and the list marker around the selection", () => {
    expect(apply("link", "our |costs |now")).toBe("our [costs](|https://|) now");
    expect(apply("link", "|- one\n- two|")).toBe("- [one two](|https://|)");
  });

  test("drops brackets the label cannot contain", () => {
    expect(apply("link", "|[docs]|")).toBe("[docs](|https://|)");
  });

  test("keeps the address of a selected link, and leaves several links alone", () => {
    expect(apply("link", "|[a](https://example.com/)|")).toBe("[a](|https://example.com/|)");
    const several = "|[a](https://example.com/) [b](https://example.org/)|";
    expect(apply("link", several)).toBe(several);
  });

  test("uses a selected URL as the address and selects the label", () => {
    expect(apply("link", "|https://example.com|")).toBe("[|text|](https://example.com)");
  });
});

describe("lists", () => {
  test("prefix every selected line, whole lines only", () => {
    expect(apply("bulletList", "intro\no|ne\n\ntw|o\nend")).toBe("intro\n|- one\n\n- two|\nend");
    expect(apply("numberedList", "|one\ntwo\n|three")).toBe("|1. one\n2. two|\nthree");
  });

  test("switch between list types and back to plain text", () => {
    expect(apply("numberedList", "|- one\n- two|")).toBe("|1. one\n2. two|");
    expect(apply("numberedList", "|1. one\n2. two|")).toBe("|one\ntwo|");
  });

  test("start a list on an empty line", () => {
    expect(apply("bulletList", "|")).toBe("- |");
    expect(apply("bulletList", "one\n|")).toBe("one\n- |");
    expect(apply("bulletList", "|\none")).toBe("- |\none");
  });
});
