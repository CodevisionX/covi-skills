#!/usr/bin/env node
// 개발 서버를 빈 포트에 띄워 화면을 라이트·다크로 찍고 내린다.
import { spawn, spawnSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import net from 'node:net';
import { kitRoot } from './ui-kit.mjs';

const freePort = () =>
  new Promise((done, fail) => {
    const probe = net.createServer();
    probe.unref();
    probe.on('error', fail);
    probe.listen(0, '127.0.0.1', () => {
      const { port } = probe.address();
      probe.close(() => done(port));
    });
  });

const waitForUrl = async (url, child) => {
  for (let i = 0; i < 300; i += 1) {
    if (child.exitCode !== null) return false;
    try {
      if ((await fetch(url)).ok) return true;
    } catch {}
    await new Promise((done) => setTimeout(done, 200));
  }
  return false;
};

// 캡처 인자에는 경로와 '>' 가 있어 셸을 거치면 안 된다. Windows 의 npx 는 .cmd 라 npm 의 npx-cli.js 를 node 로 직접 부른다.
const npxCli = join(
  dirname(process.execPath),
  'node_modules',
  'npm',
  'bin',
  'npx-cli.js',
);
const npx = (args) =>
  process.platform === 'win32'
    ? spawnSync(process.execPath, [npxCli, ...args], { encoding: 'utf8' })
    : spawnSync('npx', args, { encoding: 'utf8' });

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string' },
    path: { type: 'string', default: '/' },
    key: { type: 'string' },
    size: { type: 'string', default: '1920,1200' },
  },
});
const app = resolve(positionals[0] ?? '.');
const say = (...lines) => process.stdout.write(`${lines.join('\n')}\n`);

const findStorageKey = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findStorageKey(path);
      if (found) return found;
    } else if (/\.tsx?$/.test(entry.name)) {
      const match = readFileSync(path, 'utf8').match(
        /storageKey=["']([^"']+)["']/,
      );
      if (match && !entry.name.includes('.test.')) return match[1];
    }
  }
  return null;
};

// ui-kit 이 쓰는 Playwright 판을 따른다. 캐시 클론이 없으면 아래 판을 쓴다.
const playwrightVersion = () => {
  try {
    const kit = JSON.parse(
      readFileSync(join(kitRoot(), 'package.json'), 'utf8'),
    );
    return (
      (kit.devDependencies?.playwright ?? '').replace(/^[\^~]/, '') || '1.59.1'
    );
  } catch {
    return '1.59.1';
  }
};

const vite = join(app, 'node_modules', 'vite', 'bin', 'vite.js');
if (!existsSync(vite)) {
  say(`${app} 에 vite 가 없어요. npm install 을 먼저 해요.`);
  process.exit(1);
}
const key = values.key ?? findStorageKey(join(app, 'src'));
if (!key) {
  say(
    'ThemeProvider 의 storageKey 를 찾지 못했어요. --key covi.<제품>.color-mode 로 넘겨요.',
  );
  process.exit(1);
}
const out = resolve(
  values.out ?? join(tmpdir(), 'covi-captures', basename(app)),
);
mkdirSync(out, { recursive: true });

const port = await freePort();
const origin = `http://127.0.0.1:${port}`;
const server = spawn(
  process.execPath,
  [vite, '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
  { cwd: app, stdio: ['ignore', 'ignore', 'pipe'] },
);
let serverErrors = '';
server.stderr.on('data', (chunk) => {
  serverErrors += chunk;
});
const stopServer = () => {
  if (server.exitCode === null) server.kill();
};
process.once('exit', stopServer);

if (!(await waitForUrl(origin, server))) {
  say(`개발 서버를 띄우지 못했어요(${origin}).`, serverErrors);
  process.exit(1);
}

const version = playwrightVersion();
// 이미 깔린 Chrome·Edge 를 먼저 써서 브라우저를 내려받지 않게 한다.
const channels = ['chrome', 'msedge', null];
let channel;
const shots = [];
let failure = '';
for (const mode of ['light', 'dark']) {
  const state = join(out, `.storage-${mode}.json`);
  writeFileSync(
    state,
    JSON.stringify({
      cookies: [],
      origins: [{ origin, localStorage: [{ name: key, value: mode }] }],
    }),
  );
  const file = join(out, `${mode}.png`);
  const tryChannels = channel === undefined ? channels : [channel];
  let done = false;
  for (const candidate of tryChannels) {
    const run = npx([
      '-y',
      `playwright@${version}`,
      'screenshot',
      ...(candidate ? ['--channel', candidate] : []),
      `--viewport-size=${values.size}`,
      `--load-storage=${state}`,
      '--wait-for-selector=#root > *',
      '--wait-for-timeout=1500',
      `${origin}${values.path}`,
      file,
    ]);
    if (run.status === 0) {
      channel = candidate;
      shots.push(file);
      done = true;
      break;
    }
    failure = `${run.stdout ?? ''}${run.stderr ?? ''}${run.error?.message ?? ''}`;
  }
  if (!done) break;
}
stopServer();

if (shots.length < 2) {
  say(
    '화면을 찍지 못했어요.',
    failure.trim().split('\n').slice(-6).join('\n'),
    '',
    `Chrome·Edge 가 없는 PC 면 한 번만 브라우저를 받아요: npx -y playwright@${version} install chromium`,
  );
  process.exit(1);
}
say(
  `찍었어요(${channel ?? 'Playwright Chromium'}, ${values.size.replace(',', 'x')}):`,
  ...shots.map((file) => `  ${file}`),
);
