Use a configuration file for the settings you repeat across snippets, such as the starting URL, browser window, or saved session. Pass a CLI flag when you want to change one of those settings for a single run.

Create a configuration file
---------------------------

Put `scratchpad.config.js` or `scratchpad.config.ts` in the directory where you start Scratchpad. It looks in the current working directory even if the snippet lives in a subdirectory. If both files exist, Scratchpad loads the JavaScript file first. Export the settings object as the default export.

scratchpad.config.js

Run `npx @heymp/scratchpad@next run ./heading.js` from that directory. Scratchpad opens the configured page in a visible browser with DevTools. Restart the command after editing the configuration. Saving the snippet itself reruns it in the existing browser.

For a starter file, run `npx @heymp/scratchpad@next generate config`. If Scratchpad is [installed in your project](installation), you can also import `defineConfig` for editor suggestions when writing your settings.

Override a setting for one run
------------------------------

To try the same snippet on another page, pass `--url`. To use the configuration above in a headless run, turn DevTools off as well. Enabling DevTools always requests a visible window.

Terminal

    npx @heymp/scratchpad@next run ./heading.js --url https://example.org
    npx @heymp/scratchpad@next run ./heading.js --devtools false --headless true

Omit those flags on the next run to use the file’s settings again. For the complete command syntax, see the [CLI reference](cli-reference).

Choose browser settings
-----------------------

*   `url` (string) opens the starting page before the snippet executes.
*   `headless` (boolean) controls whether a browser window appears. Set it to `false` to watch the page without opening DevTools.
*   `devtools` (boolean) opens DevTools automatically. Set it to `true` while inspecting the DOM or network requests.
*   `pickBrowser` (boolean) opens the browser chooser at launch. Use `--pick-browser` to make the choice for a single run.
*   `launchOptions` (object) passes options to Playwright’s Chromium launcher. For example, `slowMo` adds a delay in milliseconds to Playwright actions. A top-level `headless` setting takes precedence over `launchOptions.headless`.

Inspect compiled TypeScript
---------------------------

Scratchpad bundles TypeScript snippets before execution. Set `tsWrite: true` to also write the compiled JavaScript beside the source file. Running `./snippets/heading.ts` then writes `./snippets/heading.js`. Choose a filename where generated output can be overwritten.

scratchpad.config.ts

Reuse a saved browser session
-----------------------------

If your snippet needs to run on a page that requires sign-in, save a session named `work` by following [Browser sessions](browser-sessions). Then configure Scratchpad to load that saved browser state each time you run a snippet. Replace the example URL with the page you signed in to.

scratchpad.config.js

To choose a saved session interactively, set `session: true`. To use a named session for a single run, pass `--session` with its name.

Terminal

    npx @heymp/scratchpad@next run ./heading.js --session work

Attach a debugger
-----------------

Enable remote debugging when you want an external debugger to connect to the Chrome or Chromium browser that Scratchpad launches. After starting Scratchpad, look for `CDP endpoint:` in the terminal for the browser's Chrome DevTools Protocol address.

scratchpad.config.js

With `debug: true`, Scratchpad looks for an available port starting at 9222. Set a number such as `debug: 9333` to change the starting port. For a single run, `--debug-port` enables debugging and overrides both `--debug` and the configured value.

Terminal

    npx @heymp/scratchpad@next run ./heading.js --debug-port 9444

Customize the browser before the page loads
-------------------------------------------

Add an optional `async playwright({ page })` method to the object you export from `scratchpad.config.js` when you need to set up the browser before it loads your starting URL. Scratchpad creates the page, waits for your setup method to finish, then opens the URL and runs your snippet.

This example sets the viewport to 390 by 844 pixels so you can try the page at a narrow width. With `headless: false`, you can see the result in the browser window.

scratchpad.config.js

Scratchpad passes the method an object with `page` (the tab your snippet runs in), `context` (the browser session that owns the tab), and `browser` (the browser itself). This example only needs `page`.

For more examples, see [Preview local changes against production](playwright-capabilities#preview-local-changes) or [Call a custom Node.js function from a browser snippet](custom-functions).

Use a directory of local replacements
-------------------------------------

Use `rerouteDir` to preview local edits to a page or stylesheet at the site’s usual URL. Only the Scratchpad browser receives your edits. Requests without a readable, nonempty local replacement continue to the site.

### Override a stylesheet with a local copy

Open `https://github.com` in Chrome DevTools, select **Network**, and reload. Choose a CSS request and copy its full **Request URL** and filename. GitHub serves stylesheets from `github.githubassets.com` and their filenames can change.

Save this configuration in the directory where you’ll run Scratchpad. The `preview` directory is relative to that directory.

scratchpad.config.js

Run these commands from the same directory. The clone command preserves the stylesheet’s URL path. Move the copy directly into `preview` so Scratchpad can find it by filename, then start Scratchpad. Replace `PASTE_STYLESHEET_REQUEST_URL` with the copied URL and `STYLESHEET_FILENAME.css` with its filename. If the URL uses a different directory, adjust the source path in `mv`.

Terminal

    npx @heymp/scratchpad@next clone 'PASTE_STYLESHEET_REQUEST_URL'
    mv preview/assets/STYLESHEET_FILENAME.css preview/
    npx @heymp/scratchpad@next run

Look for your replacement stylesheet’s path in the terminal. Append this temporary rule to the stylesheet in `preview` and save. Scratchpad reloads the page, and you should see a purple outline around its body.

preview/STYLESHEET\_FILENAME.css

### Match a request to a local file

For HTML document requests, keep the URL’s directory structure under `preview`. For stylesheets and scripts, put the file directly in `preview` using the last part of the request path.

*   Page `/` → `preview/index.html`
*   Page `/features` → `preview/features/index.html`
*   Page `/help/faq.html` → `preview/help/faq.html`
*   Stylesheet `/assets/css/site.css?v=2` → `preview/site.css`

Asset matching ignores the host, directory, and query string. If several requests end in `site.css`, one `preview/site.css` can replace all of them. To target one exact URL, use `rerouteUrl`. See [Preview local changes against production](playwright-capabilities#preview-local-changes).