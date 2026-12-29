# AGENTS.md

WordPress plugin that site owners install from the wordpress.org directory. Workspace: `@quietjar/wordpress`.

- `quietjar/` is the plugin. Everything in it ships, so keep tests and tools outside of it.
- Build: `bun run build` writes `dist/quietjar.zip`. It stops when the version numbers differ.
- Test: `bun run test:wp` builds the zip and runs `test/checks.php` in WordPress Playground, on the
  oldest supported version and the newest one. It downloads WordPress, so CI and `bun run test`
  leave it out.
- There is no build step for the block. `block/editor.js` runs as written.
- `quietjar_fields()` in `settings.php` lists every setting with its place in the widget's config.
  Add new widget settings there. `style.css` is left out on purpose: the directory does not accept
  plugins that store raw code.
- License: GPL-2.0-or-later, unlike the rest of the repo. Do not copy code into this folder from the
  AGPL-3.0 workspaces, and do not put the logo in `quietjar/`: the license does not cover it.
- `directory-assets/` holds the icon (our logo), banner and screenshots for the plugin page. They go
  into the `assets` folder of the plugin's SVN repository and not into the zip.

## Release checklist

1. Change the version in `quietjar/quietjar.php` (the header and `QUIETJAR_VERSION`),
   `quietjar/block/block.json`, `quietjar/block/editor.asset.php`, `package.json` and the
   `Stable tag` in `quietjar/readme.txt`. The build stops if you miss one.
2. Add the version to the changelog in `readme.txt`. Update `Tested up to` if WordPress has a new
   major version.
3. Run `bun run test:wp`, then `bun run build`. Install `dist/quietjar.zip` on a test site and run
   the Plugin Check plugin on it.
4. First release only: check that `Contributors` is the wordpress.org username of the owner, and
   upload the zip at https://wordpress.org/plugins/developers/add/. Wait for the approval email.
5. After approval, check out `https://plugins.svn.wordpress.org/quietjar`. Replace the contents of
   `trunk` with the files from the zip, without the outer `quietjar` folder. Put the contents of
   `directory-assets/` in `assets`, next to `trunk`.
6. Run `svn cp trunk tags/<version>` and commit. The commit publishes the release right away, so
   there is no separate deploy step.
7. Open the plugin page and install the plugin from the directory on a test site.
