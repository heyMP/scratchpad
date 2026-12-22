New to Scratchpad? Follow the [installation guide](installation) to set up the CLI and browser. Then open a terminal in the directory where you want to save your first snippet.

Create a TypeScript snippet
---------------------------

Save these two lines as `heading.ts`.

heading.ts

Run it on a page
----------------

Terminal

    npx @heymp/scratchpad@next run ./heading.ts --url https://github.com

Scratchpad opens GitHub and prints the page’s main heading in the terminal. The `log()` helper also sends the value to the browser console.

Change the file and save
------------------------

Replace the last line with `log(document.location.hostname);` and save. Look for `github.com` in the same terminal. Press Control+C to finish.

Scratchpad bundles the TypeScript file before execution. Keep it in your project to edit and rerun from your IDE.

[Save the target URL in project configuration](configuration)