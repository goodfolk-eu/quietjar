import { describe, expect, test } from "bun:test";
import "./setup";
import { renderDescription } from "../src/lib/description-markdown";

function html(source: string): string {
  const container = document.createElement("div");
  container.append(renderDescription(source));
  return container.innerHTML;
}

function link(href: string, label: string): string {
  return `<a href="${href}" target="_blank" rel="nofollow ugc noopener">${label}</a>`;
}

describe("links", () => {
  test("renders Markdown links and bare URLs", () => {
    expect(html("See [our costs](https://example.com/costs) now")).toBe(
      `<p>See ${link("https://example.com/costs", "our costs")} now</p>`,
    );
    expect(html("See https://example.com/costs now")).toBe(
      `<p>See ${link("https://example.com/costs", "https://example.com/costs")} now</p>`,
    );
  });

  test("leaves the punctuation around a bare URL out of the link", () => {
    const url = "https://example.com/a";
    expect(html(`Read ${url}.`)).toBe(`<p>Read ${link(url, url)}.</p>`);
    expect(html(`(see ${url}), ok`)).toBe(`<p>(see ${link(url, url)}), ok</p>`);
    expect(html(`**${url}**`)).toBe(`<p><strong>${link(url, url)}</strong></p>`);
  });

  test.each(["“URL”", "‘URL’", "«URL»", "URL…", "URL’s"])("ends a bare URL in %s", (source) => {
    const url = "https://example.com";
    expect(html(source.replace("URL", url))).toBe(
      `<p>${source.replace("URL", link(`${url}/`, url))}</p>`,
    );
  });

  test("keeps parentheses and underscores that belong to the URL", () => {
    const url = "https://example.com/my_page_(new)";
    expect(html(url)).toBe(`<p>${link(url, url)}</p>`);
    expect(html(`[page](${url})`)).toBe(`<p>${link(url, "page")}</p>`);
    expect(html(`_see ${url} today_`)).toBe(`<p><em>see ${link(url, url)} today</em></p>`);
  });

  test("formats the label of a link", () => {
    expect(html("[**our** costs](https://example.com/)")).toBe(
      `<p>${link("https://example.com/", "<strong>our</strong> costs")}</p>`,
    );
  });

  test.each([
    "[x](javascript:alert(1))",
    "[x](JaVaScRiPt:alert(1))",
    "[x](data:text/html,hi)",
    "[x](//example.com)",
    "[x](/dashboard)",
    "[x](https://)",
    "![logo](https://example.com/logo.png)",
  ])("leaves %s as typed", (source) => {
    expect(html(source)).toBe(`<p>${source}</p>`);
  });

  test("escapes HTML and quotes", () => {
    expect(html('<img src=x onerror="alert(1)">')).not.toContain("<img");
    const container = document.createElement("div");
    container.append(renderDescription('[x](https://example.com/"onclick="alert(1))'));
    expect(container.querySelector("a")?.getAttributeNames()).toEqual(["href", "target", "rel"]);
  });
});

describe("emphasis", () => {
  test("renders bold, italic and both", () => {
    expect(html("**a** __b__ *c* _d_")).toBe(
      "<p><strong>a</strong> <strong>b</strong> <em>c</em> <em>d</em></p>",
    );
    expect(html("***a***")).toBe("<p><strong><em>a</em></strong></p>");
    expect(html("*a **b** c*")).toBe("<p><em>a <strong>b</strong> c</em></p>");
    expect(html("**a *b***")).toBe("<p><strong>a <em>b</em></strong></p>");
  });

  test.each(["**open", "5 * 3 * 2", "snake_case_name", "****", "* ", "a ** b ** c", "¯\\_(ツ)_/¯"])(
    "leaves %s as typed",
    (source) => {
      expect(html(source)).toBe(`<p>${source}</p>`);
    },
  );
});

describe("blocks", () => {
  test("keeps single line breaks and splits paragraphs on blank lines", () => {
    expect(html("one\ntwo\r\n\r\n\r\nthree")).toBe("<p>one\ntwo</p><p>three</p>");
  });

  test("renders bulleted and numbered lists between text", () => {
    expect(html("Costs:\n- *hosting*\n* domains\nThanks!")).toBe(
      "<p>Costs:</p><ul><li><em>hosting</em></li><li>domains</li></ul><p>Thanks!</p>",
    );
    expect(html("1. one\n\n2. two")).toBe("<ol><li>one</li><li>two</li></ol>");
    expect(html("3. three\n4. four")).toBe('<ol start="3"><li>three</li><li>four</li></ol>');
  });

  test("does not turn a line starting with a year into a list", () => {
    expect(html("It all began in\n1987. What a year")).toBe(
      "<p>It all began in\n1987. What a year</p>",
    );
    expect(html("- item\n1987. What a year")).toBe(
      "<ul><li>item</li></ul><p>1987. What a year</p>",
    );
  });

  test("renders nothing for empty input", () => {
    expect(html("")).toBe("");
    expect(html(" \n ")).toBe("");
  });
});

test("handles a full-length description of unclosed markers quickly", () => {
  const started = performance.now();
  for (const piece of ["*a ", "_a", "[", "[a](", "https://", "**a *b "]) {
    html(piece.repeat(2000 / piece.length));
  }
  expect(performance.now() - started).toBeLessThan(1000);
});
