Run `npx @heymp/scratchpad@next --help` to list commands. Add `--help` after a command to see its options.

run
---

Execute a local JavaScript or TypeScript file. Open DevTools to inspect the DOM alongside your snippet.

Terminal

    npx @heymp/scratchpad@next run ./heading.js --url https://github.com --devtools

*   `--headless` runs without a visible window.
*   `--ts-write` writes the compiled JavaScript beside a TypeScript file.
*   `--debug-port 9333` enables remote debugging on a chosen port.
*   `--session work` restores a named browser session.

generate
--------

Create an example configuration in your current directory.

Terminal

    npx @heymp/scratchpad@next generate config

clone
-----

Download [the GitHub homepage](https://github.com/) and preview a local edit at the same URL.

Save this `scratchpad.config.js` in your working directory. Both commands use `rerouteDir` for the local copy.

scratchpad.config.js

Run `clone` from the same directory.

Terminal

    npx @heymp/scratchpad@next clone https://github.com/

Open `preview/index.html`, change the main heading to `My local GitHub preview`, and save. Then start Scratchpad.

Terminal

    npx @heymp/scratchpad@next run

The Scratchpad browser opens `https://github.com/` with your edited heading. Save another edit to `preview/index.html` to see the page reload.

session
-------

Use `login`, `list`, `rename` and `delete` to manage saved browser state. [Follow the session guide](browser-sessions).