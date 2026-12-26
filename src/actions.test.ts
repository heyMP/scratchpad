import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ActionBar, createActions, type Entry } from './actions.js';

function setup() {
  let entries: Entry[] = [];
  const actions = createActions(1, value => { entries = value; });
  return { ...actions, labels: () => entries.map(item => item.label) };
}

test('callbacks keep state, survive failures and can be removed', async () => {
  const { action, trigger, labels } = setup();
  let count = 0;
  const remove = action('Increment', async () => {
    if (++count === 1) throw Error('retry');
  });
  await assert.rejects(trigger(1), /retry/);
  await trigger(1);
  assert.equal(count, 2);
  assert.equal(typeof remove, 'function');
  if (typeof remove === 'function') remove();
  assert.deepEqual(labels(), []);
  assert.equal(await trigger(1), false);
});

test('waits remove only their own choices and resolve once', async () => {
  const { action, trigger, labels } = setup();
  action('Inspect', () => {});
  const start = action('Start');
  const choice = action(['Yes', 'No']);
  await trigger(2);
  assert.equal(await start, undefined);
  assert.deepEqual(labels(), ['Inspect', 'Yes', 'No']);
  await trigger(4);
  assert.equal(await choice, 'No');
  assert.equal(await trigger(3), false);
  assert.deepEqual(labels(), ['Inspect']);
  assert.throws(() => action([]), TypeError);
});

test('footer handles pending keys, reload, Enter and overflow selection', async () => {
  const calls: number[] = [];
  let output = '';
  const bar = new ActionBar('test.ts', async id => {
    calls.push(id);
    return true;
  }, { rows: 24, columns: 80, write(chunk: unknown) { output += chunk; return true; } });
  const entries = Array.from({ length: 10 }, (_, id) => ({ id, label: 'Test', waiting: true }));
  bar.update(entries.slice(0, 1));
  assert.match(output, /\[enter\] Test/);
  const first = bar.key('\r');
  const duplicate = bar.key('1');
  bar.reset();
  bar.update(entries.slice(0, 2));
  await bar.key('1');
  await Promise.all([first, duplicate]);
  bar.update(entries);
  await bar.key('\x1b[C');
  await bar.key('\r');
  assert.deepEqual(calls, [0, 0, 1]);
  bar.reset();
  bar.pause(true);
  assert.ok(output.includes('\x1b[r'));
});

test('footer keeps built-in controls before registration and after removal', async () => {
  let output = '';
  const bar = new ActionBar('plain.js', async () => assert.fail('unexpected action'), {
    rows: 24, columns: 80, write(chunk: unknown) { output += chunk; return true; },
  });
  bar.reset();
  assert.match(output, /plain\.js/);
  assert.match(output, /s save session/);
  await bar.key('?');
  assert.match(output, /Use action\(\)/);
  await bar.key('?');
  bar.update([{ id: 1, label: 'Run', waiting: false }]);
  output = '';
  bar.update([]);
  assert.match(output, /No snippet actions/);
  assert.match(output, /s save session/);
  await bar.key('1');
});

test('browser details use the divider without displacing shortcuts', () => {
  let output = '';
  const terminal = { rows: 24, columns: 80, write(chunk: unknown) { output += chunk; return true; } };
  const bar = new ActionBar('plain.js', async () => true, terminal);
  bar.browserLabel = 'Google Chrome 159.0.8154.113';
  bar.reset();
  assert.match(output, /─ Google Chrome 159\.0\.8154\.113 ──/);
  assert.match(output, /s save session/);
  output = '';
  terminal.columns = 25;
  bar.draw();
  assert.doesNotMatch(output, /Google/);
  assert.match(output, /s save session/);
});
