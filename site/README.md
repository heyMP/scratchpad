# Scratchpad website

The editable HAXcms project lives in `scratchpad/`. Use Node.js 22 or newer and the same HAX CLI version used to create this site.

```sh
npm install -g @haxtheweb/create@26.12.0
cd scratchpad
hax serve
```

To validate the outline and produce the static website, run these commands from the same directory.

```sh
hax site site:validate --y --no-i
hax site site:build-static --out-dir ../dist --y --no-i
```

The export contains HTML for each page and loads the interactive HAX runtime from the HAX CDN.

## Scratchpad theme

The custom HAX theme lives in `scratchpad/custom/src/custom.js`. Its shadow DOM contains the header, guide navigation and footer. The companion `content-styles.js` styles the editable page content. The home page owns its headline, example and guide links.

After editing either theme module, rebuild the checked-in browser module from the Scratchpad repository root, then repeat the static export above.

```sh
node_modules/.bin/esbuild site/scratchpad/custom/src/custom.js --bundle --format=esm '--external:@haxtheweb/*' --outfile=site/scratchpad/custom/build/custom.es6.js
```
