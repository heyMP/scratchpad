import "@haxtheweb/code-sample/code-sample.js";
import { HAXCMSLitElementTheme, html, css, autorun, store } from "@haxtheweb/haxcms-elements/lib/core/HAXCMSLitElementTheme.js";
import { contentStyles } from "./content-styles.js";

/** @element scratchpad-theme */
class ScratchpadTheme extends HAXCMSLitElementTheme {
  static get tag() { return "scratchpad-theme"; }

  static get properties() {
    return { ...super.properties, pages: { state: true }, activeSlug: { state: true } };
  }

  countdownTimers = [];

  stopCountdown() {
    this.countdownTimers.forEach(clearTimeout);
    this.countdownTimers = [];
  }

  selectExample = (event) => {
    const option = event.target;
    if (!option.matches?.('.sp-switcher input[name="sp-snippet"]')) return;
    this.stopCountdown();
    if (option.value !== 'timer') return;
    const output = option.closest('.sp-transcript').querySelector('.sp-timer [role="log"]');
    output.textContent = 'Ready';
    this.countdownTimers = [
      setTimeout(() => output.append('\nSet'), 1000),
      setTimeout(() => output.append('\nGo!'), 2000),
    ];
  };

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("change", this.selectExample);
    this.stopTracking = autorun(() => {
      this.pages = (store.manifest?.items || [])
        .filter(item => item.metadata?.published !== false && !item.metadata?.hideInMenu)
        .map(({ title, slug }) => ({ title, slug }));
      this.activeSlug = store.activeItem?.slug;
    });
  }

  disconnectedCallback() {
    this.removeEventListener("change", this.selectExample);
    this.stopCountdown();
    this.stopTracking?.();
    super.disconnectedCallback();
  }

  HAXCMSGlobalStyleSheetContent() {
    return [...super.HAXCMSGlobalStyleSheetContent(), contentStyles];
  }

  static get styles() {
    return [super.styles, css`
      :host {
        --paper:#faf9f5; --ink:#25232d; --muted:#55525e; --accent:#5743b3; --rule:#d8d5ce;
        display:block; min-height:100vh; background:var(--paper); color:var(--ink);
        font: 1rem/1.6 system-ui,sans-serif;
      }
      :host([edit-mode]) { margin:var(--hax-tray-element-align-margin,0); }
      *, *::before, *::after { box-sizing:border-box; }
      a { color:inherit; text-decoration:none; }
      a:focus-visible { outline:3px solid var(--accent); outline-offset:4px; }
      .shell { width:min(76rem,92%); margin-inline:auto; }
      header { border-bottom:1px solid var(--rule); }
      .bar, footer .shell { display:flex; align-items:center; justify-content:space-between; gap:1rem; }
      .bar { min-height:4.75rem; }
      .brand { display:inline-flex; align-items:center; gap:.55rem; font-weight:750; font-size:1.3rem; letter-spacing:-.055em; }
      .mark { background:var(--ink); color:#dbd4ff; border-radius:6px; padding:.16rem .4rem; font:bold 1.15rem/1.5 monospace; }
      .topnav { display:flex; gap:clamp(.8rem,3vw,2.5rem); font-size:.92rem; font-weight:600; }
      .topnav a:hover, footer a:hover { text-decoration:underline; text-underline-offset:.25em; }
      .docs { display:grid; grid-template-columns:minmax(10rem,13rem) minmax(0,47rem); gap:clamp(2rem,7vw,7rem); padding-block:clamp(2rem,5vw,4.75rem); }
      aside nav { display:grid; gap:.2rem; border-left:1px solid var(--rule); }
      aside p { font:600 .85rem/1.5 monospace; color:var(--muted); margin:0 0 1rem; }
      aside a { padding:.5rem .85rem; border-left:3px solid transparent; margin-left:-1px; }
      aside a:hover { color:var(--accent); }
      aside a[aria-current="page"] { border-color:var(--accent); background:#edeaf9; color:#403185; font-weight:650; }
      article { min-width:0; }
      h1 { font:500 clamp(2.75rem,6vw,5rem)/1.03 Georgia,serif; letter-spacing:-.055em; margin:0 0 1.5rem; }
      footer { border-top:1px solid var(--rule); color:var(--muted); font-size:.9rem; }
      footer .shell { padding-block:1.3rem; }
      @media (max-width:700px) {
        .brand { font-size:1.05rem; }
        .topnav { font-size:.8rem; gap:.75rem; }
        .docs { display:block; }
        aside { margin-bottom:2rem; }
        aside nav { display:flex; flex-wrap:wrap; border:0; }
        aside a { font-size:.9rem; }
        .bar { flex-wrap:wrap; padding-block:.45rem; gap:.4rem; min-height:3.5rem; }
      }
    `];
  }

  render() {
    const pages = this.pages || [];
    const home = !this.activeSlug || this.activeSlug === "home";
    const active = pages.find(page => page.slug === this.activeSlug);
    return html`
      <a class="skip-link" href="#contentcontainer">Skip to content</a>
      <header><div class="shell bar">
        <a class="brand" href="home"><span class="mark" aria-hidden="true">&gt;_</span>Scratchpad</a>
        <nav class="topnav" aria-label="Primary"><a href="quick-start">Documentation</a><a href="https://github.com/heyMP/scratchpad">GitHub</a></nav>
      </div></header>
      <main class="shell ${home ? 'home' : 'docs'}">
        ${home ? '' : html`<aside><p>Documentation</p><nav aria-label="Guides">
          ${pages.filter(page => page.slug !== "home").map(page => html`
            <a href="${page.slug}" aria-current="${page.slug === this.activeSlug ? 'page' : 'false'}">${page.title}</a>`)}
        </nav></aside>`}
        <article id="contentcontainer" tabindex="-1">
          ${home ? '' : html`<h1>${active?.title || store.activeItem?.title}</h1>`}
          <div id="slot"><slot></slot></div>
        </article>
      </main>
      <footer><div class="shell"><span>Scratchpad</span><a href="https://www.npmjs.com/package/@heymp/scratchpad">@heymp/scratchpad on npm</a></div></footer>
    `;
  }
}

customElements.define(ScratchpadTheme.tag, ScratchpadTheme);
