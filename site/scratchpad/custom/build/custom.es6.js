// custom/src/custom.js
import "@haxtheweb/code-sample/code-sample.js";
import { HAXCMSLitElementTheme, html, css as css2, autorun, store } from "@haxtheweb/haxcms-elements/lib/core/HAXCMSLitElementTheme.js";

// custom/src/content-styles.js
import { css } from "@haxtheweb/haxcms-elements/lib/core/HAXCMSLitElementTheme.js";
var contentStyles = css`
  body { margin:0; }
  scratchpad-theme { overflow-wrap:break-word; }
  scratchpad-theme a { color:var(--accent); text-underline-offset:.2em; }
  scratchpad-theme :is(p,li) a:any-link { color:var(--accent) !important; text-decoration:underline; }
  scratchpad-theme a:focus-visible { outline:3px solid var(--accent); outline-offset:4px; }
  scratchpad-theme p, scratchpad-theme li { font:inherit; line-height:1.7; }
  scratchpad-theme h2, scratchpad-theme h3 { color:var(--ink); font-family:system-ui,sans-serif; letter-spacing:-.035em; }
  scratchpad-theme h2 { font-size:1.65rem; margin:2.2rem 0 .55rem; }
  scratchpad-theme pre { display:block; box-sizing:border-box; width:100%; min-width:0; max-width:100%; padding:1.2rem; overflow:auto; background:#25232d; color:#f8f5ff; border-radius:.5rem; }
  scratchpad-theme code { font: .92em/1.65 ui-monospace,SFMono-Regular,Consolas,monospace; }
  scratchpad-theme :is(p,li) code { display:inline; overflow-wrap:anywhere; color:#372e50 !important; background:#eeecf3 !important; border:0 !important; box-shadow:none !important; padding:.12em .3em; border-radius:.25em; }
  scratchpad-theme figure.sp-example {
    margin:1rem 0 1.5rem; min-width:0; overflow:hidden;
    border:1px solid #494451; border-radius:.55rem; background:#25232d;
  }
  scratchpad-theme .sp-example figcaption {
    margin:0; padding:.55rem 1.2rem; text-align:left;
    background:#36323f; color:#f0eaff; border-bottom:1px solid #514a5e;
    font:600 .875rem/1.5 ui-monospace,SFMono-Regular,Consolas,monospace;
    overflow-wrap:anywhere;
  }
  scratchpad-theme .sp-example code-sample {
    display:block; min-width:0; padding:.9rem; background:#25232d;
    --code-sample-background:#25232d; --code-sample-color:#efedf5;
    --code-sample-line-height:1.65; --code-sample-line-number-color:#bcb5cc;
  }
  scratchpad-theme .sp-example code-sample::part(frame) { border:0; margin:0; background:transparent; }
  scratchpad-theme .sp-example code-sample::part(frame-header) { display:none; }
  scratchpad-theme .sp-example pre { margin:0; border:0; border-radius:0; }
  scratchpad-theme .sp-hero { display:grid; grid-template-columns:minmax(0,.95fr) minmax(0,1.05fr); gap:clamp(2rem,5vw,5rem); align-items:center; padding:clamp(3rem,7vw,6rem) 0; }
  scratchpad-theme .sp-intro h1 { color:var(--ink); font:500 clamp(2.5rem,4.85vw,4.65rem)/.97 Georgia,serif; letter-spacing:-.055em; margin:0; }
  scratchpad-theme .sp-intro em { display:block; font-weight:400; color:var(--accent); }
  scratchpad-theme .sp-intro p { max-width:50ch; color:var(--muted); }
  scratchpad-theme p.sp-lead { margin:1.1rem 0 .65rem; font-size:clamp(1.08rem,1.6vw,1.3rem); color:var(--ink); }
  scratchpad-theme .sp-action { display:inline-block; margin-top:.4rem; text-decoration:none; font-weight:650; padding:.85rem 1.25rem; border-radius:.45rem; }
  scratchpad-theme .sp-transcript { min-width:0; background:#25232d; color:#faf9f5; border:1px solid #40394e; border-radius:.65rem; overflow:hidden; box-shadow:5px 5px 0 #ded9ed; }
  scratchpad-theme .sp-switcher { min-width:0; margin:0; padding:.65rem 1rem; border:0; border-bottom:1px solid #51495c; display:flex; flex-wrap:wrap; gap:.35rem; }
  scratchpad-theme .sp-switcher legend, scratchpad-theme .sp-switcher input { position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); }
  scratchpad-theme .sp-switcher label { position:relative; cursor:pointer; }
  scratchpad-theme .sp-switcher span { display:inline-block; padding:.4rem .65rem; border-radius:.35rem; color:#ddd6e8; font:600 .82rem/1.4 system-ui,sans-serif; }
  scratchpad-theme .sp-switcher label:hover span { background:#40394e; }
  scratchpad-theme .sp-switcher input:checked + span { background:#e2d7ff; color:#292037; }
  scratchpad-theme .sp-switcher input:focus-visible + span { outline:2px solid white; outline-offset:2px; }
  scratchpad-theme .sp-panels { display:grid; }
  scratchpad-theme .sp-panel { grid-area:1/1; min-width:0; visibility:hidden; }
  scratchpad-theme .sp-timer .sp-output pre { min-height:calc(3lh + 1.6rem); }
  scratchpad-theme .sp-transcript:has([value=session]:checked) .sp-session,
  scratchpad-theme .sp-transcript:has([value=timer]:checked) .sp-timer,
  scratchpad-theme .sp-transcript:has([value=scrape]:checked) .sp-scrape,
  scratchpad-theme .sp-transcript:has([value=inspect]:checked) .sp-inspect,
  scratchpad-theme .sp-transcript:has([value=export]:checked) .sp-export { visibility:visible; }
  scratchpad-theme .sp-transcript h2 { padding:.9rem 1.15rem; background:#312a40; color:#faf9f5; }
  scratchpad-theme .sp-transcript .sp-example figcaption { background:transparent; color:#cabaf7; border:0; padding:.75rem 1rem 0; }
  scratchpad-theme .sp-transcript .sp-output figcaption { color:#bfe1b8; }
  scratchpad-theme .sp-transcript figcaption::before { content:""; display:inline-block; width:.55em; height:.55em; margin-right:.6em; border-radius:50%; background:currentColor; }
  scratchpad-theme .sp-transcript figure.sp-example { border:0; border-radius:0; }
  scratchpad-theme .sp-transcript figure.sp-output { border-top:1px solid #51495c; background:#201e26; }
  scratchpad-theme .sp-transcript pre { padding:.6rem 1rem 1rem; }
  scratchpad-theme .sp-keyword { color:#d4b8ff; }
  scratchpad-theme .sp-string { color:#f2cf9e; }
  scratchpad-theme :is(.sp-hero,.sp-recipes) pre > code { white-space:pre; overflow-wrap:normal; font-size:clamp(.75rem,1vw,.9rem); }
  scratchpad-theme :is(.sp-hero,.sp-recipes) pre:focus-visible { outline:3px solid #c5afff; outline-offset:-3px; }
  scratchpad-theme .sp-transcript h2 { font-size:1.08rem; margin:0; }
  scratchpad-theme .sp-transcript figure { margin:0; border-radius:.6rem .6rem 0 0; }
  scratchpad-theme .sp-transcript .sp-output { border-top:0; border-radius:0 0 .6rem .6rem; }
  scratchpad-theme .sp-output pre { background:#201e26; color:#d4e9be; }
  scratchpad-theme .sp-recipes { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:2rem; }
  scratchpad-theme .sp-recipes h3 { margin:0; }
  scratchpad-theme .sp-guides { border-top:1px solid var(--rule); padding:2rem 0 4rem; }
  scratchpad-theme .sp-guides h2 { font:500 2.5rem/1.15 Georgia,serif; margin:0 0 1.6rem; }
  scratchpad-theme .sp-cards { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); column-gap:3rem; }
  scratchpad-theme .sp-cards a { display:block; padding:1rem .25rem; border-top:1px solid var(--rule); text-decoration:none; }
  scratchpad-theme .sp-cards a:hover { border-color:var(--accent); background:#f5f2ff; }
  scratchpad-theme .sp-cards h3 { margin:0; font-size:1.1rem; text-decoration:underline; text-underline-offset:.2em; }
  scratchpad-theme .sp-cards p { margin:.25rem 0 0; color:var(--muted); font-weight:400; }
  scratchpad-theme pre > code { display:block; min-width:0; max-width:100%; white-space:pre-wrap; overflow-wrap:anywhere; background:transparent !important; color:inherit !important; border:0 !important; box-shadow:none; padding:0; }
  scratchpad-theme a.sp-action { background-color:#5743b3 !important; color:white !important; }
  @media (max-width:760px) {
    scratchpad-theme .sp-hero, scratchpad-theme .sp-recipes, scratchpad-theme .sp-cards { grid-template-columns:minmax(0,1fr); }
    scratchpad-theme .sp-hero { padding:1.65rem 0 2.75rem; gap:1.5rem; }
    scratchpad-theme .sp-guides h2 { font-size:2rem; }
    scratchpad-theme .sp-recipes pre { padding:.75rem; }
  }
`;

// custom/src/custom.js
var ScratchpadTheme = class extends HAXCMSLitElementTheme {
  static get tag() {
    return "scratchpad-theme";
  }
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
    if (option.value !== "timer") return;
    const output = option.closest(".sp-transcript").querySelector('.sp-timer [role="log"]');
    output.textContent = "Ready";
    this.countdownTimers = [
      setTimeout(() => output.append("\nSet"), 1e3),
      setTimeout(() => output.append("\nGo!"), 2e3)
    ];
  };
  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("change", this.selectExample);
    this.stopTracking = autorun(() => {
      this.pages = (store.manifest?.items || []).filter((item) => item.metadata?.published !== false && !item.metadata?.hideInMenu).map(({ title, slug }) => ({ title, slug }));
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
    return [super.styles, css2`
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
    const active = pages.find((page) => page.slug === this.activeSlug);
    return html`
      <a class="skip-link" href="#contentcontainer">Skip to content</a>
      <header><div class="shell bar">
        <a class="brand" href="home"><span class="mark" aria-hidden="true">&gt;_</span>Scratchpad</a>
        <nav class="topnav" aria-label="Primary"><a href="quick-start">Documentation</a><a href="https://github.com/heyMP/scratchpad">GitHub</a></nav>
      </div></header>
      <main class="shell ${home ? "home" : "docs"}">
        ${home ? "" : html`<aside><p>Documentation</p><nav aria-label="Guides">
          ${pages.filter((page) => page.slug !== "home").map((page) => html`
            <a href="${page.slug}" aria-current="${page.slug === this.activeSlug ? "page" : "false"}">${page.title}</a>`)}
        </nav></aside>`}
        <article id="contentcontainer" tabindex="-1">
          ${home ? "" : html`<h1>${active?.title || store.activeItem?.title}</h1>`}
          <div id="slot"><slot></slot></div>
        </article>
      </main>
      <footer><div class="shell"><span>Scratchpad</span><a href="https://www.npmjs.com/package/@heymp/scratchpad">@heymp/scratchpad on npm</a></div></footer>
    `;
  }
};
customElements.define(ScratchpadTheme.tag, ScratchpadTheme);
