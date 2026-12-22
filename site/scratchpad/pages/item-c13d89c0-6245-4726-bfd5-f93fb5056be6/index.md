Scratchpad makes these functions available directly inside files you execute with `scratchpad run`. You can inspect the live page, print results, and save them on your computer without an import or a configuration file.

Console output
--------------

*   `log(...values)` prints in both the Scratchpad terminal and the browser console. Try `log(document.title, location.href)` to see which page your snippet is inspecting.
*   `clear()` clears both consoles. Put `await clear()` at the start of a snippet when you want fresh output after each save.
*   `nodelog(...values)` sends values directly to the Node.js terminal. For example, `await nodelog('Finished reading the page')` prints a terminal-only progress message.

Local files
-----------

Use paths relative to the directory where you started Scratchpad. These operations return promises. Use `await` when your next step depends on the result.

*   `writeFile(path, data)` creates a file or replaces its contents. Use `JSON.stringify(value)` to save an object as JSON.
*   `appendFile(path, data)` adds data to the end of a file, creating it if needed. Include a newline when you want each entry on its own line.
*   `readFile(path, 'utf8')` reads a local file as text. For a JSON file, pass the returned string to `JSON.parse`.

Save a page summary
-------------------

Run this example in a working directory where Scratchpad can create `page-summary.txt`. Each run replaces that file with the current page title, appends the URL, then reads the result back into both consoles.

page-summary.js

Terminal

    npx @heymp/scratchpad@next run ./page-summary.js --url https://github.com

To make another Node.js operation available in your snippet, see [Call a custom Node.js function from a browser snippet](custom-functions).