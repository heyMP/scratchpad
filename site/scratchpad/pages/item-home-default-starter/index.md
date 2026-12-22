A front-end dev’s _best friend._
================================

A browser REPL for your IDE. Write JavaScript or TypeScript, hit save, and see what your snippet finds on the live page.

Take your Chrome snippets with you. Keep them in your repo and share them with your team.

[Run your first snippet](quick-start)

Choose a snippet  Scrape titles  Inspect a link  Save to disk  Log over time  Reuse a session

Scrape this page’s guide titles
-------------------------------

guides.js

    const guides = document.querySelectorAll(
      '.sp-cards h3'
    );
    for (const guide of guides) {
      log(guide.textContent.trim());
    }

Terminal output

    Installation
    CLI reference
    Built-in functions
    Configuration
    Playwright capabilities
    Browser sessions

Inspect the quick-start link with TypeScript
--------------------------------------------

inspect.ts

    const link =
      document.querySelector<HTMLAnchorElement>(
        '.sp-action'
      );
    log(link?.getAttribute('href'));

Terminal output

    quick-start

Save the page headline to a local file
--------------------------------------

headline.js

    const headline =
      document.querySelector('.sp-intro h1');
    await writeFile(
      'headline.txt', headline.textContent.trim()
    );
    log(await readFile('headline.txt', 'utf8'));

Terminal output

    A front-end dev’s best friend.

Log a countdown with setTimeout
-------------------------------

countdown.js

    log('Ready');
    setTimeout(() => log('Set'), 1000);
    setTimeout(() => log('Go!'), 2000);

Live terminal output

Read a repository’s star count
------------------------------

Terminal · save a session named work

    npx @heymp/scratchpad@next session login --name work
    # Sign in to GitHub in the browser, then close the tab.

stars.js

    const star = '[data-telemetry-action="repo.header.toggle_star"]';
    const count = '[data-component="CounterLabel"]';
    const stars = document.querySelector(`${star} ${count}`);
    log(`This repo has ${stars.textContent.trim()} ⭐`);

Terminal · reuse the saved session

    npx @heymp/scratchpad@next run ./stars.js \
      --session work \
      --url https://github.com/heyMP/scratchpad

Example terminal output

    This repo has 3 ⭐

More snippets to try
--------------------

### Find images missing alt text

Use a typed DOM query to print the image URLs from the page you’re inspecting.

check-images.ts

    const images =
      document.querySelectorAll<HTMLImageElement>(
        'img:not([alt])'
      );
    for (const image of images) {
      log(image.currentSrc || image.src);
    }

### Try a local style on a live page

Edit a stylesheet in your IDE. Run this snippet to apply it in your Scratchpad browser.

preview.js

    const css = await readFile(
      './preview.css', 'utf8'
    );
    const style =
      document.createElement('style');
    style.textContent = css;
    document.head.append(style);

[Replace a deployed stylesheet on request](playwright-capabilities#preview-local-changes)

Inside the docs
---------------

[

### Installation

Get the CLI, set up your browser, and check your installation.

](installation)[

### CLI reference

Run a file, clone a snippet, or generate a config from your terminal.

](cli-reference)[

### Built-in functions

Print values from the browser and read or write local files from a snippet.

](built-in-functions)[

### Configuration

Set a starting URL, open DevTools, and tune your Playwright browser.

](configuration)[

### Playwright capabilities

Intercept a production request and preview a local change in your browser.

](playwright-capabilities)[

### Browser sessions

Save a sign-in and reuse it the next time you run a snippet.

](browser-sessions)