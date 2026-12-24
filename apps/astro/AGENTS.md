# AGENTS.md

Astro integration that site owners install from npm. Workspace: `@quietjar/astro`.

- Build: `bun run build` typechecks and emits JavaScript and types to `dist/`. Node does not strip
  types inside `node_modules`, so the package cannot ship its TypeScript source.
- Test: `bun test` builds the site in `test/fixture` with the real Astro build.
- `src/options.ts` copies the widget's config type, because the widget workspace is private.
  `test/options.test.ts` fails the typecheck when the two drift apart.
- License: MIT, unlike the rest of the repo. Apart from that config type, do not copy code into
  `src/` from the AGPL-3.0 workspaces.
- Publish: `npm publish` from this folder. The `prepack` script builds first. CI does not publish.
- The [integrations directory](https://astro.build/integrations/) reads `name`, `description`,
  `repository` and `homepage` from npm, and finds the package by its `astro-integration` keyword.
