import type { Browser, BrowserContext, JSHandle, LaunchOptions } from 'playwright';
import { ActionBar, createActions } from './actions.js';
import util from 'node:util';
import { basename, join } from 'node:path'
import fs from 'node:fs/promises';
import type { Processor, ProcessorOpts } from './Processor.js';
import { getSession, saveSessionFromContext } from './login.js';
import { OperationCancelledError, findAvailableDebugPort, getCdpWebSocketUrl } from './utils.js';
import { launchBrowserWithRecovery } from './launchBrowser.js';
import { rerouteLocal } from './lib/index.js';
util.inspect.defaultOptions.maxArrayLength = null;
util.inspect.defaultOptions.depth = null;

function nodelog(value: any) {
  console.log(value);
}

function writeFile(path: string, data: any) {
  return fs.writeFile(join(process.cwd(), path), data);
}

function appendFile(path: string, data: any) {
  return fs.appendFile(join(process.cwd(), path), data);
}

function readFile(...args: Parameters<typeof fs.readFile>) {
  return fs.readFile(...args);
}

function stripDebugLaunchArgs(args: string[]): string[] {
  return args.filter(
    (arg) => !arg.startsWith('--remote-debugging-port=') && arg !== '--remote-allow-origins=*',
  );
}

export function buildLaunchOptions(opts: ProcessorOpts, debugPort?: number): LaunchOptions {
  const bypassCSPArgs = opts.bypassCSP ? ['--disable-web-security'] : [];
  const devtoolsArgs = opts.devtools ? ['--auto-open-devtools-for-tabs'] : [];
  const debugArgs = debugPort
    ? [`--remote-debugging-port=${debugPort}`, '--remote-allow-origins=*']
    : [];
  const launchArgs = opts.launchOptions?.args ?? [];
  const userArgs = debugPort ? stripDebugLaunchArgs(launchArgs) : launchArgs;
  const headless = opts.devtools
    ? false
    : opts.headless !== undefined
      ? !!opts.headless
      : opts.launchOptions?.headless;
  return {
    ...opts.launchOptions,
    ...(headless !== undefined && { headless }),
    args: [...bypassCSPArgs, ...devtoolsArgs, ...debugArgs, ...userArgs],
  };
}

function restoreStdin() {
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(false);
    process.stdin.pause();
  }
}

function setupKeypressListener(context: BrowserContext, browser: Browser, bar: ActionBar) {
  if (!process.stdin.isTTY) {
    return;
  }

  let saving = false;

  const cleanup = () => {
    process.stdout.off('resize', bar.draw);
    process.stdin.off('data', onKey);
    bar.pause(true);
    restoreStdin();
  };

  browser.on('disconnected', cleanup);

  process.stdin.setRawMode(true);
  process.stdin.resume();

  process.stdout.on('resize', bar.draw);
  process.stdin.on('data', onKey);
  async function onKey(key: Buffer) {
    if (key[0] === 3) {
      cleanup();
      await browser.close();
      process.exit(0);
    }

    if (saving) return;
    if (key.toString() !== 's') return bar.key(key.toString());
    bar.pause(true);

    saving = true;
    process.stdin.setRawMode(false);
    process.stdin.pause();

    try {
      await saveSessionFromContext(context);
    } catch (error) {
      if (!(error instanceof OperationCancelledError)) {
        console.error(error);
      }
    } finally {
      saving = false;
      bar.pause(false);
      if (process.stdin.isTTY) {
        process.stdin.setRawMode(true);
        process.stdin.resume();
      }
    }
  }
}

export async function browser(processor: Processor) {
  // Resolve debug port if debugging is enabled
  let debugPort: number | undefined;
  if (processor.opts.debug) {
    const preferredPort = typeof processor.opts.debug === 'number'
      ? processor.opts.debug
      : undefined;
    debugPort = await findAvailableDebugPort(preferredPort);
  }

  // Launch the browser (with recovery if Chromium is not installed)
  let browserLabel = '';
  const browser = await launchBrowserWithRecovery(
    buildLaunchOptions(processor.opts, debugPort),
    processor.opts.pickBrowser,
    process.stdin.isTTY && process.stdout.isTTY ? label => { browserLabel = label; } : undefined,
  );
  const context = await browser.newContext({
    storageState: processor.opts.session ? await getSession(processor.opts.session) : undefined,
    bypassCSP: processor.opts.bypassCSP,
  });
  const page = await context.newPage();
  const playwrightConfig = processor.opts.playwright;

  if (debugPort && browser.browserType().name() !== 'chromium') {
    console.log('The Chromium debug endpoint is unavailable for this browser.');
  } else if (debugPort) {
    const wsUrl = await getCdpWebSocketUrl(debugPort);
    if (wsUrl) {
      console.log(`CDP endpoint: ${wsUrl}`);
    } else {
      console.log(`CDP endpoint: http://127.0.0.1:${debugPort}/json/version`);
    }
  }

  if (processor.opts.rerouteDir) {
    await rerouteLocal(page, processor.opts.rerouteDir);
  }

  let run = 0;
  let registry: JSHandle<ReturnType<typeof createActions>> | undefined;
  const bar = new ActionBar(basename(processor.opts.file ?? ''), id =>
    registry!.evaluate((actions, id) => actions.trigger(id), id));
  bar.browserLabel = browserLabel || `${browser.browserType().name()} ${browser.version()}`;
  await page.exposeBinding('__scratchpadActions', ({ frame }, generation, entries) => {
    if (frame === page.mainFrame() && generation === run && Array.isArray(entries)
      && entries.every(item => item && typeof item.label === 'string' && Number.isInteger(item.id))) {
      bar.update(entries);
    }
  });

  // Exposed functions
  await context.exposeFunction('writeFile', writeFile);
  await context.exposeFunction('appendFile', appendFile);
  await context.exposeFunction('readFile', readFile);
  await context.exposeFunction('nodelog', (...value: any) => {
    console.log(...value);
  });
  await context.exposeFunction('clear', () => {
    console.clear();
    bar.draw();
    page.evaluate(() => {
      console.clear()
    });
  });

  // Allow playwright config override
  if (playwrightConfig && typeof playwrightConfig === 'function') {
    await playwrightConfig({ browser, context, page });
  }

  // Create a page
  if (processor.opts.url) {
    await page.goto(processor.opts.url);
  }

  async function execute() {
    const generation = run = bar.reset();
    await registry?.dispose();
    const current = await page.evaluateHandle(createActions, generation);
    if (generation !== run) return current.dispose();
    registry = current;
    await current.evaluate(({ action }, func) => {
      function log(...value: any[]) {
        setTimeout(() => {
          console.log(...value);
        }, 100);
        nodelog(
          // @ts-ignore
          ...value.flatMap((i: any) => {
            const protoName = Object.prototype.toString.call(i);
            const protoNamePrettyPrint = protoName.replace('object ', '').replace(/\[|\]/g, '') + ':';

            if (protoName === '[object Undefined]') {
              return [i];
            }
            if (protoName === '[object Array]') {
              return [protoNamePrettyPrint, i];
            }
            if (protoName === '[object Set]') {
              return [protoNamePrettyPrint, [...i.values()]];
            }
            if (protoName === '[object Map]') {
              return [protoNamePrettyPrint, [...i.entries()]];
            }
            if (protoName === '[object Generator]') {
              return [protoNamePrettyPrint, i.next()];
            }
            if (typeof i[Symbol.iterator] === 'function') {
              if (!['[object String]', '[object Array]'].includes(protoName)) {
                return [protoNamePrettyPrint, [...i]]
              }
            }
            else if (protoName === '[object Function]') {
              return ['ƒ:', i.toString()]
            }
            /**
             * @todo: Promises should pretty print much nicer, like chromium.
             */
            else if (protoName === '[object Promise]') {
              return [protoNamePrettyPrint, i];
            }
            return [protoNamePrettyPrint, i];
          })
        );
      }

      try {
        eval(`
          (async () => {
            try {
              ${func}
            } catch (Error) {
              nodelog(Error.toString());
              throw Error;
            }
          })()
        `);
      } catch (error) {
        if (!(error instanceof Error)) {
          log(`An unkown error has occurred.`);
          return;
        }
        log(error.toString())
      }
    },
      processor.func
    );
  }

  // Evaluate JavaScript
  processor.addEventListener('change', () => execute().catch(console.error));
  processor.start();
  setupKeypressListener(context, browser, bar);
}

