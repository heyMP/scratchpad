The `playwright` callback in `scratchpad.config.js` runs before Scratchpad opens the starting URL. Use it to intercept a request and control what the browser receives.

Preview local changes against production
----------------------------------------

Use `rerouteUrl` to try a local stylesheet in the context of a production page. People visiting the site still get the deployed stylesheet. Only the Scratchpad browser receives your local copy.

### Choose the asset to replace

Open `https://github.com/features` in Chrome DevTools, select **Network**, and reload. Select the stylesheet you want to change and copy its full **Request URL**, including any query string. Save a copy of its contents as `preview/site.css` in your project. Scratchpad serves the entire file, so start with the deployed CSS or your full local build.

### Map the request to your file

In the project directory, run `npm install --save-dev @heymp/scratchpad@next` so your configuration can import the helper. Add the following to `scratchpad.config.js`. Replace `url` with the page you are previewing and `target` with the stylesheet URL you copied.

scratchpad.config.js

### Run the preview and verify a change

Run `npx scratchpad run` from the project directory. When the page requests the stylesheet, the terminal prints `Reroute url:` followed by the target and local path. Append this temporary rule to `preview/site.css` and save.

preview/site.css

Scratchpad reloads the page when the file changes. Look for the purple outline, then remove the rule and continue editing. If the reroute message is missing, compare `target` with the actual request in Network. If Scratchpad reports that it could not read the file, check that `source` points to a nonempty file relative to the directory where you ran the command.

Call a custom Node.js function from a browser snippet
-----------------------------------------------------

See [Custom functions](custom-functions) for a worked example that reads a local JSON file from a browser snippet. Scratchpad also provides [Built-in functions](built-in-functions) for common tasks such as logging and reading local files.