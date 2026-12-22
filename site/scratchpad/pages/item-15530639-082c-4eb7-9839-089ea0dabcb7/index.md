When a snippet depends on being signed in, save browser state once and reuse it on later runs.

Capture a session
-----------------

Terminal

    npx @heymp/scratchpad@next session login --name work

In the browser that opens, navigate to your application and sign in. Close the browser to save the session.

Run with saved state
--------------------

Terminal

    npx @heymp/scratchpad@next run ./heading.js --session work --url https://github.com/dashboard

This command runs the `heading.js` snippet from the [Quick start](quick-start) using the saved `work` session. Replace the example URL with the dashboard or other page you signed in to.

### Set the session in your configuration

To reuse the session on every run, put these settings in `scratchpad.config.js` in the directory where you run Scratchpad.

scratchpad.config.js

Run the same snippet from that directory. Scratchpad reads the session name and URL from the configuration.

Terminal

    npx @heymp/scratchpad@next run ./heading.js

With either command, Scratchpad opens the dashboard using the saved session. Look for your dashboard’s heading in the terminal. If the app sends you back to its sign-in page, capture the `work` session again and retry.

Choose a saved session interactively
------------------------------------

In an interactive terminal, pass `--session` without a name to open the picker. Use the arrow keys to highlight a saved session and press Enter. The browser opens after you choose.

Terminal

    npx @heymp/scratchpad@next run ./heading.js --url https://github.com/dashboard --headless false --session

Example session picker

    ◆  Select a session
    │  ● work (saved Dec 22, 2026)
    │  ○ staging
    └

### Save the current browser state under a new name

Make any changes you want to save in the open browser, such as signing in again. With the browser still open, switch to the terminal and press s when you see Press 's' to save session. Select **Create new session**, type a name, and press Enter.

Example save prompt

    ◆  Save session
    │  ● Create new session
    │  ○ work
    │  ○ staging
    └
    
    ◆  Session name
    │  work-refreshed
    └
    👻 Session saved as "work-refreshed"

### Update an existing session

To replace saved state, press s while the browser is open, choose the existing session in **Save session**, and confirm the overwrite.

Example overwrite prompt

    ◆  Save session
    │  ○ Create new session
    │  ● work (saved Dec 22, 2026)
    │  ○ staging
    └
    
    ◆  Overwrite session "work"?
    │  ● Yes / ○ No
    └
    👻 Session saved as "work"

Manage your sessions
--------------------

Terminal

    npx @heymp/scratchpad@next session list
    npx @heymp/scratchpad@next session rename work staging
    npx @heymp/scratchpad@next session delete staging