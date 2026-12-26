import playwright from 'playwright';
import type { LaunchOptions } from 'playwright';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { accessSync, constants, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { cancel, log, note, select } from '@clack/prompts';
import { confirmAction, findExistingChromiumBuilds } from './utils.js';

type BrowserChoice = LaunchOptions | 'webkit' | 'firefox';

function getBuildFromPath(execPath: string): string {
  const match = execPath.match(/chromium-(\d+)/);
  return match ? `chromium-${match[1]}` : 'chromium';
}

function hasChromeCanary(): boolean {
  let paths: string[];
  switch (process.platform) {
    case 'darwin':
      paths = ['/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary'];
      break;
    case 'linux':
      paths = ['/opt/google/chrome-canary/chrome'];
      break;
    case 'win32': {
      const roots = [process.env.LOCALAPPDATA, process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)']];
      if (process.env.HOMEDRIVE) {
        roots.push(join(process.env.HOMEDRIVE, 'Program Files'), join(process.env.HOMEDRIVE, 'Program Files (x86)'));
      }
      paths = roots.flatMap(root => root ? [join(root, 'Google', 'Chrome SxS', 'Application', 'chrome.exe')] : []);
      break;
    }
    default:
      return false;
  }
  return paths.some(path => {
    try {
      accessSync(path, constants.X_OK);
      return statSync(path).isFile();
    } catch {
      return false;
    }
  });
}

export function browserChoices({ channel, executablePath }: LaunchOptions) {
  const builds = findExistingChromiumBuilds(playwright.chromium.executablePath());
  const choices: { label: string; value: BrowserChoice }[] = [
    { label: 'Google Chrome (system installation)', value: { channel: 'chrome' } },
    ...(hasChromeCanary() ? [{ label: 'Google Chrome Canary', value: { channel: 'chrome-canary' } }] : []),
    ...(existsSync(playwright.webkit.executablePath())
      ? [{ label: 'Playwright WebKit', value: 'webkit' as const }]
      : []),
    ...(existsSync(playwright.firefox.executablePath())
      ? [{ label: 'Playwright Firefox', value: 'firefox' as const }]
      : []),
    ...builds.map(build => ({
      label: `chromium-${build.build}`,
      value: { executablePath: build.executablePath },
    })),
  ];
  if (executablePath || (channel && !choices.some(choice => typeof choice.value !== 'string' && choice.value.channel === channel))) {
    choices.unshift({
      label: `Configured browser (${executablePath || channel})`,
      value: { channel, executablePath },
    });
  }
  return choices;
}

export function launchBrowserChoice(choice: BrowserChoice, commonOptions: LaunchOptions) {
  if (typeof choice === 'string') {
    const args = commonOptions.args?.filter(arg =>
      !arg.startsWith('--remote-debugging-port=') &&
      !['--remote-allow-origins=*', '--auto-open-devtools-for-tabs', '--disable-web-security'].includes(arg)
    );
    return playwright[choice].launch({ ...commonOptions, args });
  }
  return playwright.chromium.launch({ ...commonOptions, ...choice });
}

export async function launchBrowserWithRecovery(
  launchOptions: LaunchOptions,
  pickBrowser?: boolean,
  report = (label: string) => log.info(`Browser: ${label}`),
) {
  if (pickBrowser) {
    if (!process.stdin.isTTY || !process.stdout.isTTY) {
      throw new Error('--pick-browser requires an interactive terminal.');
    }
    const { channel, executablePath, ...commonOptions } = launchOptions;
    const choice = await select<BrowserChoice>({
      message: 'Pick a browser to use.',
      options: browserChoices({ channel, executablePath }),
    });
    if (typeof choice === 'symbol') {
      cancel('Browser selection cancelled.');
      process.exit(1);
    }
    return launchBrowserChoice(choice, commonOptions);
  }

  if (launchOptions.channel || launchOptions.executablePath) {
    return playwright.chromium.launch(launchOptions);
  }

  try {
    const browser = await playwright.chromium.launch({ ...launchOptions, channel: 'chrome' });
    report(`Google Chrome ${browser.version()}`);
    return browser;
  } catch (chromeError) {
    if (!(chromeError instanceof Error) ||
        !/Chromium distribution 'chrome' is not (?:found|supported)/.test(chromeError.message)) {
      throw chromeError;
    }
  }

  try {
    const browser = await playwright.chromium.launch(launchOptions);
    report(getBuildFromPath(playwright.chromium.executablePath()));
    return browser;
  } catch (error) {
    if (!(error instanceof Error) || !error.message.includes('Executable doesn\'t exist')) {
      throw error;
    }

    const expectedPath = playwright.chromium.executablePath();
    const builds = findExistingChromiumBuilds(expectedPath);

    for (const build of builds) {
      let browser;
      try {
        browser = await playwright.chromium.launch({
          ...launchOptions,
          executablePath: build.executablePath,
        });
      } catch (launchError) {
        log.warn(`Could not launch chromium-${build.build}: ${String(launchError)}`);
        continue;
      }
      note(
        `chromium-${build.build} (auto-selected)\n\nTip: Use --pick-browser to choose a different version.`,
        'Browser',
      );
      return browser;
    }

    note(
      'No usable local Chromium or Google Chrome installation was found.',
      'Browser',
    );
    const ok = await confirmAction('Download the correct version now?');
    if (!ok) {
      console.log('You can install it manually:\n\n  npx playwright install chromium\n');
      process.exit(1);
    }

    const require = createRequire(import.meta.url);
    const cli = join(dirname(require.resolve('playwright/package.json')), 'cli.js');
    execFileSync(process.execPath, [cli, 'install', 'chromium'], { stdio: 'inherit' });
    const browser = await playwright.chromium.launch(launchOptions);
    report(getBuildFromPath(playwright.chromium.executablePath()));
    return browser;
  }
}
