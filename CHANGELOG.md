# @heymp/scratchpad

## 1.0.0-next.26

### Minor Changes

- ed7ddc2: Scratchpad now tries installed Google Chrome first for runs and logins, with Playwright Chromium as a fallback when Chrome is unavailable. Use `run --pick-browser` to choose Google Chrome, a configured browser, cached Chromium builds, or detected installations of Chrome Canary, Playwright Firefox, and Playwright WebKit.
- 9a75bc2: Add `--pick-browser` flag to the `run` command that lets you choose from installed Chromium versions. When the expected Chromium is missing, scratchpad now auto-selects the newest available build and displays browser info using @clack/prompts note and log helpers.

### Patch Changes

- a42d670: Fix TypeScript errors caused by @clack/prompts 1.8.0 returning `T | symbol` from prompt functions. Added explicit return type annotations and type casts after `isCancel` guards in utils.ts and login.ts.

## 1.0.0-next.25

### Patch Changes

- 62c9c51: Fix npm install for consumers by removing the published `preinstall` guard and adopting LavaMoat's dev-only install protection.

## 1.0.0-next.24

### Minor Changes

- 7356914: Add a `debug` config option and `--debug` CLI flag for remote debugging.

  When enabled, scratchpad auto-picks an available port starting from 9222 (or uses a port you specify) and prints the CDP WebSocket endpoint on launch. This replaces manually setting `--remote-debugging-port` and `--remote-allow-origins=*` in `launchOptions.args`.

  ```js
  export default {
    url: "https://example.com",
    debug: true,
  };
  ```

  ```bash
  npx @heymp/scratchpad@next run --debug ./my-test-file.js
  npx @heymp/scratchpad@next run --debug-port 9333 ./my-test-file.js
  ```

### Patch Changes

- 4942f1f: Delete multiple saved browser sessions at once.

  Omitting session names on `session delete` now shows a checkbox picker so you can select several sessions before confirming. You can also pass multiple names on the command line:

  ```bash
  npx @heymp/scratchpad@next session delete
  npx @heymp/scratchpad@next session delete work personal
  ```

## 1.0.0-next.23

### Minor Changes

- 750b851: Add named session management with a new `session` command.

  Sessions are stored in `~/.scratchpad/sessions/<name>.json` and can be reused from any project directory.

  **Save a session**

  ```bash
  npx @heymp/scratchpad@next session login
  npx @heymp/scratchpad@next session login --name work
  ```

  **Use a session**

  ```bash
  npx @heymp/scratchpad@next run --session work ./my-test-file.js
  npx @heymp/scratchpad@next run --session ./my-test-file.js
  ```

  **Manage sessions**

  ```bash
  npx @heymp/scratchpad@next session list
  npx @heymp/scratchpad@next session rename work personal
  npx @heymp/scratchpad@next session delete work
  ```

  Interactive session selection uses an arrow-key picker (with a numbered readline fallback in non-interactive environments). Press `s` during `run` to save the current browser session mid-flight.

  **Breaking changes**

  - Removed `scratchpad generate login` (use `scratchpad session login` instead)
  - Removed `--login` and `--session-path` from `scratchpad run` (use `--session [name]` instead)
  - Removed `login` and `sessionPath` config options (use `session` instead)

  **Migration**

  If you previously used `generate login`, move your session file to the new location:

  ```bash
  mkdir -p ~/.scratchpad/sessions
  cp .scratchpad/login.json ~/.scratchpad/sessions/default.json
  ```

## 1.0.0-next.22

### Patch Changes

- 7fd8f67: Fix devtools launch option for newer versions of Playwright by using --auto-open-devtools-for-tabs arg instead of the removed devtools property on LaunchOptions.
- fc2a03a: Adding Launch options overrides

  The `launchOptions` field passes options directly through to Playwright's [`chromium.launch()`](https://playwright.dev/docs/api/class-browsertype#browser-type-launch). This is useful for setting custom browser args, slow motion, or any other Playwright launch option without scratchpad needing to expose each one individually.

  ```js
  export default {
    url: "https://example.com",
    launchOptions: {
      args: ["--remote-debugging-port=9222", "--remote-allow-origins=*"],
    },
  };
  ```

  The top-level `headless` and `devtools` fields continue to work as shortcuts. When both a top-level shortcut and `launchOptions` set the same value, the top-level shortcut wins. The `args` array from `launchOptions` is concatenated with any args added by other config fields (e.g. `bypassCSP`), so neither set is lost.

## 1.0.0-next.21

### Minor Changes

- 69be532: Ability to configure session storage path and correctly handle "~" home directory paths.
- 6ba7d90: Add "--disable-web-security" flag when using bypassCSP

## 1.0.0-next.20

### Patch Changes

- 9a81107: Update esbuild depencency

## 1.0.0-next.19

### Patch Changes

- 02e9e73: Add bypassCSP flag to run command.

  Example:

  ```bash
  scratchpad run test.ts --bypassCSP
  ```

## 1.0.0-next.18

### Patch Changes

- 2b88c36: File argument for run command optional

  ```bash
  npx @heymp/scratchpad@next run
  ```

## 1.0.0-next.17

### Minor Changes

- 96cefea: Add clone command to copy remote files locally

  ```bash
  npx @heymp/scratchpad@next clone https://www.example.com/scripts.js
  ```

  Added new generic helper to reroute both document and asset file types.

  scratchpad.config.ts

  ```ts
  export default Scratchpad.defineConfig({
    playwright: async (args) => {
      const { page } = args;
      Scratchpad.rerouteLocal(page, "pages");
    },
  });
  ```

## 1.0.0-next.16

### Patch Changes

- 7522bd7: Fix: generate config failing

## 1.0.0-next.15

### Minor Changes

- 2f0fffb: Add new generate commands

  **Generate document**

  Fetch HTML source of url and save it to a local file. This is helpful when using the `rerouteDocument` command.

  ```bash
  npx @heymp/scratchpad@next generate document https://www.example.com pages
  ```

  **Generate login**

  Launch a new browser that saves your session so it can be reused.

  ```bash
  npx @heymp/scratchpad@next generate login
  ```

  You can then reuse the session by using the `login` option when using the `run` command.

  ```bash
  npx @heymp/scratchpad@next run --login
  ```

## 1.0.0-next.14

### Minor Changes

- 71270e1: Add config and playwright rerouting helpers

  Export `defineConfig`, `rerouteUrl`, `rerouteDocument`.

  Example:

  ```ts
  import * as Scratchpad from "@heymp/scratchpad";

  export default Scratchpad.defineConfig({
    devtools: true,
    url: "https://www.redhat.com/en",
    playwright: async (args) => {
      const { page } = args;
      await Scratchpad.rerouteDocument(page, "./pages");
      await Scratchpad.rerouteUrl(page, {
        type: "path",
        target: "**/rh-cta/rh-cta.js",
        source: "./rh-cta.js",
      });
    },
  });
  ```

## 1.0.0-next.13

### Minor Changes

- 21f3bed: Add global readFile method

  Example

  ```js
  await readFile("./log.txt", "utf8");
  ```

## 1.0.0-next.12

### Patch Changes

- 541383a: Fix: logging undefined breaks log output

  fixes: #58

## 1.0.0-next.11

### Minor Changes

- 708f25e: Support ts config files

  `scratchpad.config.ts`

  ```ts
  import { Config } from "@heymp/scratchpad/src/config.js";

  export function hi(name: string) {
    console.log(`Hi there ${name}`);
  }

  declare global {
    interface Window {
      hi: typeof hi;
    }
  }

  export default {
    playwright: async (args) => {
      const { context } = args;
      await context.exposeFunction("hi", hi);
    },
  } satisfies Config;
  ```

  `test.ts`

  ```.ts
  /// <reference path="./scratchpad.config.ts" />

  window.hi('Bob');
  ```

## 1.0.0-next.10

### Patch Changes

- e628851: Fix cannot find package '@commander-js/extra-typings error.

## 1.0.0-next.9

### Patch Changes

- 556669b: Update Readme

## 1.0.0-next.8

### Major Changes

- 4aa2817: Add `generate config` command [#38](https://github.com/heyMP/scratchpad/issues/38)

  ```bash
  npx @heymp/scratchpad generate --help

  Usage: scratchpad generate [options] [command]

  Generate files from templates.

  Options:
    -h, --help      display help for command

  Commands:
    config          Generates an example config file.
    help [command]  display help for command
  ```

- 4aa2817: Add `run` command

  ```bash
  npx @heymp/scratchpad run --help

  Usage: cli run [options] <file>

  Execute a file in a browser.

  Arguments:
    file                  file to execute in the browser.

  Options:
    --headless [boolean]  specify running the browser in headless
                          mode.
    --devtools [boolean]  open browser devtools automatically.
    --ts-write [boolean]  write the js output of the target ts file.
    --url [string]        specify a specific url to execute the code
                          in.
    -h, --help            display help for command
  ```

### Minor Changes

- ea5b50d: Add `writeFile`, `appendFile` exposed functions. (#44)[https://github.com/heyMP/scratchpad/issues/44]

  ```.js
  await writeFile('./log.txt', 'hello');
  await appendFile('./log.txt', '\n');
  await appendFile('./log.txt', 'world');
  ```

  Include custom exposed functions example.

  ```.js
  import { join } from 'node:path'
  import fs from 'node:fs/promises';

  function loadFile(path) {
    return fs.readFile(join(process.cwd(), path), 'utf8');
  }

  export default /** @type {import('@heymp/scratchpad/src/config').Config} */ ({
    playwright: async (args) => {
      const { context, page } = args;
      await context.exposeFunction('loadFile', loadFile)
    }
  });
  ```

- a242c0f: ⚠️ Change config types directory.

  ```js
  export default /** @type {import('@heymp/scratchpad/src/config').Config} */ ({});
  ```

## 1.0.0-next.7

### Minor Changes

- c31a8f9: Expose Playwright runtime context to scratchpad.config.js [#40](https://github.com/heyMP/scratchpad/issues/40)

  `scratchpad.config.js`

  ```js
  export default /** @type {import('@heymp/scratchpad/config').Config} */ ({
    devtools: true,
    playwright: async (args) => {
      const { context, page } = args;
      // block esmodule shims
      await context.route(/es-module-shims\.js/, async (route) => {
        await route.abort();
      });
      await page.goto("https://ux.redhat.com");
    },
  });
  ```

- f6fb1f2: Add option for writing the js output to a file based on the compiled
  ts target. Use `--ts-write` as a boolean flag in the cli.

### Patch Changes

- c31a8f9: Add typings for scratchpad.config.js [#37](https://github.com/heyMP/scratchpad/issues/37)

  ```js
  export default /** @type {import('@heymp/scratchpad/config').Config} */ ({
    devtools: true,
    headless: true,
    url: "https://google.com",
  });
  ```

## 1.0.0-next.6

### Minor Changes

- 2bcb56e: Add `scratchpad.config.js` file as an alternative to specifying scratchpad options
  using the CLI flags.

  ```js
  export default {
    devtools: true,
    headless: false,
    url: "https://www.google.com",
  };
  ```

  NOTE: CLI flags will take precidence over config file options.

## 1.0.0-next.5

### Minor Changes

- db0f2af: Open devtools automatically with cli flag. Use the `--devtools` flag
  to enable the devtools in the browser.

## 1.0.0-next.4

### Minor Changes

- 7b6410e: Migrate from tsc to esbuild for TS compilation

## 1.0.0-next.3

### Major Changes

- f5c9bc4: Migrate to Playwright

## 1.0.0-next.2

### Patch Changes

- 68ec5fb: Fix bin entrypoint

## 1.0.0-next.1

### Patch Changes

- 8883144: Fix log arguments typings

## 1.0.0-next.0

### Major Changes

- 79b0eda: Typescript Support

  Compiles files ending in `.ts` using tsc.

  Example:

  ```bash
  npm install @heymp/scratchpad
  ```

  Recommended tsconfig.json settings.

  ```json
  {
    "target": "esnext",
    "compilerOptions": {
      "types": ["./node_modules/@heymp/scratchpad/types.d.ts"]
    }
  }
  ```
