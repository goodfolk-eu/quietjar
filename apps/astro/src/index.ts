import type { AstroIntegration } from "astro";
import type { QuietJarOptions } from "./options.js";

export type { QuietJarOptions } from "./options.js";

const WIDGET_SRC = "https://quietjar.com/js/latest/quietjar.js";

// The ClientRouter replaces the body, and the widget with it, so the widget script runs again
// after each swap. The router re-executes any new script tag it finds after that event, which
// would boot the widget twice, so the tag is removed as soon as the browser has started on it.
const LOADER = `(() => {
  const load = () => {
    const script = document.createElement("script");
    script.src = ${JSON.stringify(WIDGET_SRC)};
    document.head.append(script);
    script.remove();
  };
  load();
  document.addEventListener("astro:after-swap", load);
})();`;

// biome-ignore lint/style/noDefaultExport: `astro add` only supports a default export
export default function quietjar(options: QuietJarOptions): AstroIntegration {
  return {
    name: "@quietjar/astro",
    hooks: {
      "astro:config:setup": ({ injectScript, logger }) => {
        // `astro add` writes a call without arguments.
        if (!options?.site) {
          logger.warn(
            'The support button is off because the site key is missing. Copy it from your QuietJar dashboard: quietjar({ site: "qj_your_site_id" })',
          );
          return;
        }
        injectScript("head-inline", `window.QuietJar = ${toInlineJson(options)};\n${LOADER}`);
      },
    },
  };
}

/** Astro writes the script unescaped, so a `</script>` in a label would end it early. */
function toInlineJson(value: unknown): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}
