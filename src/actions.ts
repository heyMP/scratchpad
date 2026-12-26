export type Entry = { id: number; label: string; waiting: boolean };

// Playwright serializes this function into the page. Keep callbacks in the
// snippet's realm and send only display metadata to the terminal.
export function createActions(run: number, publish = (entries: Entry[]) =>
  (window as any).__scratchpadActions(run, entries)) {
  let next = 0;
  const handlers = new Map<number, { entry: Entry; invoke: () => unknown }>();
  const update = () => publish(Array.from(handlers.values(), item => item.entry));

  function action(input: string | string[], handler?: () => unknown) {
    const labels = Array.isArray(input) ? input : [input];
    if (!labels.length || labels.some(label => typeof label !== 'string' || !label.trim())
      || (handler !== undefined && (Array.isArray(input) || typeof handler !== 'function'))) {
      throw new TypeError('Provide a nonempty action label and optional callback, or a list of labels');
    }
    const ids: number[] = [];
    function remove() {
      for (const id of ids) handlers.delete(id);
      update();
    }
    function register(invoke: (label: string) => unknown) {
      for (const label of labels) {
        const id = ++next;
        ids.push(id);
        handlers.set(id, { entry: { id, label, waiting: !handler }, invoke: () => invoke(label) });
      }
      update();
    }
    if (handler) {
      register(() => handler());
      return remove;
    }
    return new Promise<string | undefined>(resolve => register(label => {
      remove();
      resolve(Array.isArray(input) ? label : undefined);
    }));
  }

  return {
    action,
    async trigger(id: number) {
      const item = handlers.get(id);
      if (!item) return false;
      await item.invoke();
      return true;
    },
  };
}

type Terminal = Pick<NodeJS.WriteStream, 'rows' | 'columns' | 'write'>;
const terminal = process.stdin.isTTY && process.stdout.isTTY ? process.stdout : undefined;
const clean = (text: string) => text.replace(/[\x00-\x1f\x7f-\x9f]/g, ' ');

export class ActionBar {
  browserLabel = '';
  private entries: Entry[] = [];
  private pending = new Set<number>();
  private offset = 0;
  private visible = false;
  private paused = false;
  private help = false;
  private size = 9;
  private run = 0;

  constructor(
    private file: string,
    private trigger: (id: number) => Promise<boolean>,
    private out: Terminal | undefined = terminal,
  ) {}

  reset() {
    this.run++;
    this.pending.clear();
    this.offset = 0;
    this.help = false;
    this.update([]);
    return this.run;
  }

  update(entries: Entry[]) {
    if (!this.out && entries.length) {
      console.warn('Scratchpad actions require an interactive terminal.');
      return;
    }
    this.entries = entries;
    this.draw();
  }

  hide() {
    if (this.visible) this.out?.write('\x1b7\x1b[r\x1b8\x1b[J');
    this.visible = false;
  }

  pause(value: boolean) {
    this.paused = value;
    this.draw();
  }

  draw = () => {
    const out = this.out;
    if (!out || this.paused || out.rows < 6 || out.columns < 2) return this.hide();
    const width = out.columns - 1;
    const rows = out.rows - 4;
    const waiting = this.entries.some(item => item.waiting);
    const single = waiting && this.entries.length === 1;
    const items = this.entries.map(({ id, label }, index) =>
      '[' + (single ? 'enter' : index + 1) + '] ' + (this.pending.has(id) ? '… ' : '') + clean(label));
    this.size = items.length > 9 || items.join('    ').length > width ? 1 : 9;
    if (this.size === 9 || this.offset >= items.length) this.offset = 0;
    const picker = this.size === 1 && items.length > 1;
    const controls = picker
      ? '← →  ' + (this.offset + 1) + '/' + items.length + '  [enter] ' + items[this.offset].replace(/^\[\d+\] /, '')
      : items.join('    ') || 'No snippet actions';
    const title = '── ' + (waiting ? 'Waiting for action' : 'Actions') + ' ── ' + clean(this.file) + ' ';
    const help = items.length
      ? '1–9 run   ← → browse   enter select   ? close help'
      : 'Use action() in your snippet to add controls.   ? close help';
    const browser = clean(this.browserLabel);
    const detail = browser && browser.length + 4 <= width ? ' ' + browser + ' ──' : '';
    const lines = [
      title.padEnd(width, '─'), controls,
      detail.padStart(width, '─'),
      this.help ? help : 's save session    c clear    ? help    ctrl+c quit',
    ];
    // Reserve four rows below the scrolling log, preserving the output cursor.
    if (!this.visible) out.write('\n\n\n\n\x1b[4A');
    this.visible = true;
    const footer = lines.map((line, i) =>
      '\x1b[' + (rows + i + 1) + ';1H\x1b[2K' +
      (i === 1 ? '\x1b[1;36m' : '\x1b[2m') + line.slice(0, width) + '\x1b[0m').join('');
    out.write('\x1b7\x1b[1;' + rows + 'r' + footer + '\x1b8');
  };

  async key(key: string) {
    if (!this.out || this.paused) return;
    if (key === 'c') { console.clear(); return this.draw(); }
    if (key === '?') { this.help = !this.help; return this.draw(); }
    if (!this.entries.length) return;
    if (this.size === 1 && ['\x1b[D', '\x1b[C'].includes(key)) {
      const count = this.entries.length;
      this.offset = (this.offset + count + (key === '\x1b[C' ? 1 : -1)) % count;
      return this.draw();
    }
    let index = -1;
    if (key === '\r' && (this.size === 1 || (this.entries.length === 1 && this.entries[0].waiting))) {
      index = this.offset;
    } else if (this.size === 9 && /^[1-9]$/.test(key)) {
      index = Number(key) - 1;
    }
    const item = this.entries[index];
    if (!item || this.pending.has(item.id)) return;
    const run = this.run;
    const start = Date.now();
    this.pending.add(item.id);
    console.log('›', clean(item.label));
    this.draw();
    try {
      const fired = await this.trigger(item.id);
      if (run === this.run && fired && !item.waiting) {
        console.log('✓', clean(item.label), Date.now() - start + 'ms');
      }
    } catch (error) {
      if (run === this.run) console.error('✗', clean(item.label), error);
    } finally {
      if (run === this.run) {
        this.pending.delete(item.id);
        this.draw();
      }
    }
  }
}
