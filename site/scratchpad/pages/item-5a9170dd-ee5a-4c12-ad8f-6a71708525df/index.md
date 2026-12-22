Scratchpad snippets can already use [Built-in functions](built-in-functions) such as `log()` and `readFile()` directly. Use a custom function when you want to call your own Node.js logic from a snippet.

Suppose you want to compare a page heading with a local JSON fixture. Define a Node.js function that reads the fixture, then use Playwright’s `context.exposeFunction` to give the browser a name for it. The file read runs in Node.js. Your snippet calls the function on `window` and awaits its result.

Define and expose the function
------------------------------

Save `{"heading":"Software still starts with you"}` as `expected.json` in the directory where you run Scratchpad. If GitHub has updated its homepage, use the heading printed in the [Quick start](quick-start). Add this example to `scratchpad.config.js`. If you already have a `playwright` callback, add the registration to that callback.

scratchpad.config.js

Call it from the page
---------------------

Save the following as `check-heading.js`. Playwright returns a promise to the browser, even when the Node.js function returns a value synchronously.

check-heading.js

Run `npx @heymp/scratchpad@next run ./check-heading.js`. When the GitHub heading matches your fixture, `matches` is `true`.

Pages and frames in this browser context can call the exposed function. This helper reads one specific fixture. For a helper that should be available only on the current page and its frames, register it with `page.exposeFunction` instead.