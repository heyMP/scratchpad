# @heymp/scratchpad

A super fast way of debugging javascript snippets in a Playwright browser.  If you love [Chrome snippets]([url](https://developer.chrome.com/blog/devtools-tips-26))
but hate that they aren't portable then give Scratchpad a try!

https://github.com/heyMP/scratchpad/assets/3428964/2a58d587-510d-418f-bd8a-99958e1d8277

[Promo and documentation site source](site/README.md)

## Usage

```bash
npx @heymp/scratchpad@next run ./my-test-file.js
```

Note: This is still in development. Use the `next` tag until 1.0 release is ready.

## Commands

```bash
Usage: @heymp/scratchpad@next [options] [command]

Run TS/JS snippets in a locally

Options:
  -V, --version          output the version number
  -h, --help             display help for command

Commands:
  run [options] [file]   Execute a file in a browser.
  generate               Generate files from templates.
  clone [options] <url>  Generates a local copy of a file from a url.
  session                Manage saved browser sessions.
  help [command]         display help for command

run options:
  --headless [boolean]   specify running the browser in headless mode.
  --devtools [boolean]   open browser devtools automatically.
  --ts-write [boolean]   write the js output of the target ts file.
  --url [string]         specify a specific url to execute the code in.
  --session [name]       use a saved browser session by name, or pick one interactively
  --debug                enable remote debugging (auto-picks port from 9222)
  --debug-port <port>    remote debugging port (implies --debug)
```

## Config

An alternative to using the CLI flags, you can create `scratchpad.config.js`.

### Available Properties

| Property | Type | Description |
|----------|------|-------------|
| `headless` | `boolean` | Specify running the browser in headless mode. |
| `devtools` | `boolean` | Open browser devtools automatically. |
| `tsWrite` | `boolean` | Write the JS output of the target TS file to disk. |
| `url` | `string` | Specify a specific URL to execute the code in. |
| `session` | `string \| true` | Use a saved browser session by name, or set to `true` to pick one interactively. |
| `bypassCSP` | `boolean` | Bypass Content Security Policy (CSP) when running code. |
| `debug` | `boolean \| number` | Enable CDP remote debugging. Set to `true` to auto-pick a port from 9222, or a number for a specific port. |
| `rerouteDir` | `string` | The default directory to use for rerouting requests to local files. |
| `launchOptions` | `LaunchOptions` | Playwright [launch options](https://playwright.dev/docs/api/class-browsertype#browser-type-launch) passed directly to `chromium.launch()`. |
| `playwright` | `function` | Async method for altering the Playwright runtime. |

```js
export default /** @type {import('@heymp/scratchpad/src/config').Config} */ ({
  devtools: true,
  url: 'https://google.com',
  headless: true,
});
```

### Remote debugging

Use the `debug` option to enable Chrome DevTools Protocol (CDP) remote debugging. Scratchpad auto-picks an available port starting from 9222 (or uses a port you specify) and prints the CDP endpoint on launch.

```js
export default ({
  url: 'https://example.com',
  debug: true,
  // or debug: 9333,
});
```

```bash
scratchpad run --debug ./my-snippet.js
scratchpad run --debug-port 9333 ./my-snippet.js
```

This replaces manually setting `--remote-debugging-port` and `--remote-allow-origins=*` in `launchOptions.args`.

### Launch Options

Scratchpad tries installed Google Chrome first. If Chrome is missing or unsupported, Scratchpad tries Playwright Chromium. Set an explicit channel or executable path to require a specific browser.

The `launchOptions` field passes options directly through to Playwright's [`chromium.launch()`](https://playwright.dev/docs/api/class-browsertype#browser-type-launch). This is useful for setting custom browser args, slow motion, or any other Playwright launch option without scratchpad needing to expose each one individually.

```js
export default ({
  url: 'https://example.com',
  launchOptions: {
    slowMo: 100,
    channel: 'chrome',
  },
});
```

The top-level `headless` and `devtools` fields continue to work as shortcuts. When both a top-level shortcut and `launchOptions` set the same value, the top-level shortcut wins. The `args` array from `launchOptions` is concatenated with any args added by other config fields (e.g. `bypassCSP`), so neither set is lost. When `debug` is enabled, any `--remote-debugging-port` or `--remote-allow-origins=*` entries in `launchOptions.args` are replaced by the auto-configured debug args.

### Playwright runtime

The `scratchpad.config.js` exposes a method for altering the playwright runtime.
This allows you to interact with the Playwright API to perform actions like blocking
network requests or navigating to different urls. See [https://playwright.dev/](https://playwright.dev/) for documentation on using the Playwright runtime.

```js
export default ({
  devtools: true,
  url: 'https://google.com',
  headless: true,
  playwright: async (args) => {
    const { page, context } = args;
  }
});
```

#### Define Config

While you can create a `scratchpad.config.js` file above without installing this package,
it's recommended to install `@heymp/scratchpad` and use the `defineConfig` helper to access
the correct types.

**Usage:**

`scratchpad.config.js`
```ts
import { defineConfig } from '@heymp/scratchpad';

export default defineConfig({
  devtools: true,
  url: 'https://google.com',
  headless: true,
});
```

#### Save browser session

Scratchpad can save and reuse browser sessions (cookies, local storage, etc.) so you can authenticate once and run scripts against a logged-in site. Sessions are stored as named files in `~/.scratchpad/sessions/` and can be used from any project directory.

**Save a session**

```bash
npx @heymp/scratchpad@next session login
```

This prompts for a session name (default: `session-YYYY-MM-DD`), then launches a browser where you can sign in. When you close the browser, scratchpad saves the session.

To skip the name prompt:

```bash
npx @heymp/scratchpad@next session login --name work
```

**Use a saved session**

```bash
npx @heymp/scratchpad@next run --session work ./my-test-file.js
```

To pick a session interactively (arrow keys + Enter):

```bash
npx @heymp/scratchpad@next run --session ./my-test-file.js
```

**Manage sessions**

```bash
npx @heymp/scratchpad@next session list
npx @heymp/scratchpad@next session rename work personal
npx @heymp/scratchpad@next session delete work
```

Omit the session name on `delete` or `rename` to pick from an arrow-key list. Delete prompts for confirmation before removing a session.

You can also set a default session in `scratchpad.config.js`:

```js
export default defineConfig({
  session: 'work',
});
```

Or set `session: true` to always show the interactive picker when running.

**Migrating from older versions**

If you previously saved sessions with `generate login`, your session file may be at `.scratchpad/login.json` in your project directory. Move it to a named session under the new location:

```bash
mkdir -p ~/.scratchpad/sessions
cp .scratchpad/login.json ~/.scratchpad/sessions/default.json
npx @heymp/scratchpad@next run --session default ./my-test-file.js
```

🚨 It is highly recommended to add the `~/.scratchpad` directory to your `.gitignore` file. Never commit or share your session files!

#### Reroute Local Files

The `rerouteLocal` function allows you to replace the contents of a document or asset file with a local file from your system. This is incredibly useful for testing changes or developing components in the context of a live site without deploying your code.

When used, `rerouteLocal` also watches for file for changes. If you save an update to the file, the Playwright page will automatically reload to reflect your latest edits, providing a fast feedback loop.

**How it works:**

* It intercepts requests made by the Playwright `page.
* If the request is not of type `document` it will URL's path to a local file structure. 
* If the request is of type `document` (e.g. `http://example.com/user/profile`) and you've set your local directory to `'./my-pages'`, the function will look for `'./my-pages/user/profile/index.html'`.

**Usage:**

You would typically use this function within the `playwright` async method in your `scratchpad.config.js`:

`scratchpad.config.js`
```javascript
import { defineConfig, rerouteDocument } from '@heymp/scratchpad';

export default defineConfig({
  url: 'https://example.com', // The initial URL you are working with
  playwright: async (args) => {
    const { page } = args;

    // Tell Scratchpad to serve local HTML files from the './pages' directory
    // whenever a document is requested.
    await rerouteLocal(page, './pages');

    // Now, if you navigate to https://example.com/some/path,
    // Scratchpad will try to serve './pages/some/path/index.html'.
    // If that file doesn't exist, it will load the original page from the web.

    // If there is a local file of `./assets/scripts.js` it will serve the contents
    // of that local file.
  }
});
```

#### Reroute Documents [deprecated]

The `rerouteDocument` function allows you to replace the HTML content of any webpage with a local HTML file from your system. This is incredibly useful for testing changes or developing components in the context of a live site without deploying your code.

When used, `rerouteDocument` also watches your local HTML file for changes. If you save an update to the file, the Playwright page will automatically reload to reflect your latest edits, providing a fast feedback loop.

**How it works:**

* It intercepts requests made by the Playwright `page` that are for HTML documents.
* It maps the URL's path to a local file structure. For instance, if you are on `http://example.com/user/profile` and you've set your local directory to `'./my-pages'`, the function will look for `'./my-pages/user/profile/index.html'`.

**Usage:**

You would typically use this function within the `playwright` async method in your `scratchpad.config.js`:

`scratchpad.config.js`
```javascript
import { defineConfig, rerouteDocument } from '@heymp/scratchpad';

export default defineConfig({
  url: 'https://example.com', // The initial URL you are working with
  playwright: async (args) => {
    const { page } = args;

    // Tell Scratchpad to serve local HTML files from the './pages' directory
    // whenever a document is requested.
    await rerouteDocument(page, './pages');

    // Now, if you navigate to https://example.com/some/path,
    // Scratchpad will try to serve './pages/some/path/index.html'.
    // If that file doesn't exist, it will load the original page from the web.
  }
});
```

#### Reroute URLs

The `rerouteUrl` function gives you the power to intercept network requests for specific assets (like JavaScript files, CSS, images, or API calls) and redirect them. You can reroute a `target` URL to either another live `source` URL or to a `source` local file from your system. This is incredibly useful for testing local versions of assets against a live site, mocking API responses, or redirecting to different service endpoints without deploying code.

If you save an update to this file, the Playwright page will automatically reload to show your latest edits, creating a very fast development feedback loop.

**How it works:**

* It uses Playwright's `page.route()` to intercept network requests that match the `target` URL or pattern you specify.
* If you set `type: 'url'`, it fetches the content from your specified `source` URL instead of the original `target`.
* If you set `type: 'path'`, it serves the content from your local `source` file. It also starts watching this file, and if any changes are detected, it reloads the page.

**Usage:**

You typically use `rerouteUrl` within the `playwright` async method in your configuration file (e.g., `scratchpad.config.js`):

`scratchpad.config.js`
```javascript
import * as Scratchpad from '@heymp/scratchpad';

export default Scratchpad.defineConfig({
  url: 'https://www.your-website.com',
  playwright: async (args) => {
    const { page } = args;

    // Example 1: Reroute a specific JavaScript file to a local version
    await Scratchpad.rerouteUrl(page, {
      type: 'path',
      target: '**/scripts/main-app.js', // Intercept requests for this JS file
      source: './local-dev/main-app.js'  // Serve your local version instead
    });

    // Example 2: Reroute an API call to a different endpoint
    await Scratchpad.rerouteUrl(page, {
      type: 'url',
      target: 'https://api.production.com/data', // Original API endpoint
      source: 'https://api.staging.com/data'     // Reroute to staging API
    });

    // Example 3: Reroute an API call to a local mock JSON file
    await Scratchpad.rerouteUrl(page, {
      type: 'path',
      target: 'https://api.production.com/user/settings',
      source: './mocks/user-settings.json' // Serve local mock data
    });

    // Now, when the page requests '**/scripts/main-app.js',
    // your local './local-dev/main-app.js' will be served and auto-reloaded on change.
    // Requests to 'https://api.production.com/data' will go to the staging API.
  }
});
```

## Clone command

The `clone` command generates a local copy of a file or document from a given URL.

```bash
npx @heymp/scratchpad@next clone <url> [--dir <string>]
```

| Option | Description |
|--------|-------------|
| `--dir <string>` | Source directory where you want to save the document. Overrides `rerouteDir` from `scratchpad.config.js` if set. |

## Session command

| Subcommand | Description | Example |
|------------|-------------|---------|
| login | Launch a browser and save the session under a name when you close it. | `npx @heymp/scratchpad@next session login --name work` |
| list | List saved browser sessions. | `npx @heymp/scratchpad@next session list` |
| delete | Delete a saved browser session. Omit the name to pick one interactively. | `npx @heymp/scratchpad@next session delete work` |
| rename | Rename a saved browser session. Omit names to pick and rename interactively. | `npx @heymp/scratchpad@next session rename work personal` |

## Generate files

| Method | Description                                | Example   |
|--------|--------------------------------------------|-----------|
| config | Generates an example config file. | `npx @heymp/scratchpad@next generate config` |
| document | Fetch HTML source of url and save it to a local file. This is helpful when using the `rerouteDocument` command. | `npx @heymp/scratchpad@next generate document https://www.example.com pages ` |

## Default exposed functions 

The following functions are exposed by default that can be used in the `run` commands target file.

| Method | Description                                | Example   |
|--------|--------------------------------------------|-----------|
| log    | Log data to the stdnout of our terminal and to the Chromium Console it's running. Supports logging advanced types like Arrays, Generators, Iteratiors, Maps, Sets, and Functions. | `log(new Map([[1,2]])` |
| clear  | Clear the previous console output results. | `clear()` |
| writeFile  | Write data to a local file. | `writeFile('./log.txt', data)` |
| appendFile  | Append data to a local file. | `appendFile('./log.txt', data)` |
| readFile  | read data from a local file. | `readFile('./log.txt', 'utf8')` |


**Log example**

```js
clear();
function* generator(limit) {
  for (let i = 0; i < limit; i++) {
    yield i;
  }
}

const set = new Set([1,2]);
const map = new Map([[1,2]]);

const gen = generator(10);
log([1,3]);
log(gen);
log(gen.next());
log([...gen]);
log(set);
log(map);
log(set.values());
log([...set.values()]);
log([...set.entries()]);
log(new Promise(res => res()));
log(function hello() { return 'world' });
log(undefined);
```

## Interactive actions

Run `node bin/cli.js run examples/actions.ts --headless` from the repository
in an interactive terminal. The footer appears below the log on every interactive run, even when the snippet defines no actions.

```js
let count = 0;
const remove = action('Increment', () => log(++count));

await action('Continue');
const choice = await action(['Double', 'Leave as is']);
if (choice === 'Double') count *= 2;
remove();
log(count);
```

- `action(label, callback)` registers a repeatable action and returns a function
  that removes it. Async callbacks stay disabled until they settle. Errors
  appear in the log and you can retry.
- `await action(label)` pauses the snippet until you choose that action.
- `await action(labels)` returns the selected label and removes that group.

Press the displayed number, or Enter for a single waiting action. When the
controls exceed nine items or the terminal width, browse with ← and → and
press Enter to select. Use `c` to clear output, `?` for help, `s` to save
the session, and Ctrl+C to quit. Saving the snippet replaces the controls.
Work already started in the page can still finish.

## Custom exposed functions

You can provide your own custom exposed functions using the `scratchpad.config.js` file.

```.js
import * as Scratchpad from '@heymp/scratchpad';
import { join } from 'node:path'
import fs from 'node:fs/promises';

function loadFile(path) {
  return fs.readFile(join(process.cwd(), path), 'utf8');
}

export default defineConfig({
  playwright: async (args) => {
    const { context, page } = args;
    await context.exposeFunction('loadFile', loadFile)
  }
});
```

## Typescript

Scratchpad also has out of the box support for Typescript. Any file that ends with `.ts` will
be first transpiled by `esbuild` command.

To output the transpiled JavaScript file to disk alongside the `.ts` file, you can pass the `--ts-write` option.

```bash
npx @heymp/scratchpad@next run my-script.ts --ts-write
```

While you can execute typescript files using the
`npx @heymp/scratchpad` command, it is reccommended to install the package locally so you can
import the library typings.

Example:

```bash
npm install @heymp/scratchpad
```

Recommended `tsconfig.json` settings. NOTE: your local `tsconfig.json` file is only used to
for your local Typescript LSP. The `tsc` commnand built in to the Scratchpad ignores
your local `tsconfig.json` file. If you need to add custom rules to the compiled output
that is executed in the chromium browser then you will need hand the ts -> js compile step
yourself.

```json
{
  "target": "esnext",
  "compilerOptions": {
    "types": ["./node_modules/@heymp/scratchpad/types.d.ts"]
  }
}
```

An alternative to the `tsconfig.json` file is to use the following triple-slash comment
in your `.ts` files:

```ts
/// <reference path="./node_modules/@heymp/scratchpad/types.d.ts" />
```

## Development

Use `yarn setup` instead of `yarn install` or `npm install`. This repo uses
[LavaMoat allow-scripts](https://github.com/LavaMoat/LavaMoat/tree/main/packages/allow-scripts)
to run only approved dependency lifecycle scripts.

```bash
yarn setup
```

```bash
./bin/cli.js -h
```
