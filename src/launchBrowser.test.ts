import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import playwright from 'playwright';
import { browserChoices, launchBrowserChoice, launchBrowserWithRecovery } from './launchBrowser.js';

for (const engine of ['webkit', 'firefox'] as const) {
  test(`picker discovers installed ${engine} and launches it with portable options`, async t => {
    const cache = mkdtempSync(join(tmpdir(), 'picker-'));
    t.after(() => rmSync(cache, { recursive: true, force: true }));
    for (const name of ['chromium', 'firefox', 'webkit'] as const) {
      t.mock.method(playwright[name], 'executablePath', () => join(cache, name));
    }

    const empty = browserChoices({});
    assert.ok(empty.some(option => typeof option.value !== 'string' && option.value.channel === 'chrome'));
    assert.ok(empty.every(option => typeof option.value !== 'string'));

    writeFileSync(join(cache, engine), '', { mode: 0o755 });
    const choices = browserChoices({ executablePath: '/custom/chrome' });
    const installed = choices.filter(option => typeof option.value === 'string');
    assert.deepEqual(installed.map(option => option.value), [engine]);
    const started = t.mock.method(playwright[engine], 'launch', async () => ({}));
    await launchBrowserChoice(installed[0].value, {
      headless: true,
      args: ['--remote-debugging-port=9222', '--disable-web-security', '--custom'],
    });
    assert.deepEqual(started.mock.calls[0].arguments, [{ headless: true, args: ['--custom'] }]);
  });
}

test('default launch tries Chrome first and falls back when Chrome is missing', async t => {
  const launch = t.mock.method(playwright.chromium, 'launch', async (options: { channel?: string }) => {
    if (options.channel === 'chrome') throw new Error("Chromium distribution 'chrome' is not found");
    return {};
  });
  await launchBrowserWithRecovery({ headless: true });
  assert.deepEqual(launch.mock.calls.map(call => call.arguments[0]), [
    { headless: true, channel: 'chrome' }, { headless: true },
  ]);
});

test('an explicitly requested channel reports its launch failure directly', async t => {
  const error = new Error("Chromium distribution 'chrome' is not found");
  const launch = t.mock.method(playwright.chromium, 'launch', async () => { throw error; });
  await assert.rejects(launchBrowserWithRecovery({ channel: 'chrome' }), error);
  assert.equal(launch.mock.callCount(), 1);
});
