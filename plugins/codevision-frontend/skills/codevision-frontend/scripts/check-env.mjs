#!/usr/bin/env node
// 프론트 세팅 전에 이 PC 를 점검한다. 막는 문제가 있으면 종료 코드 1.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import net from 'node:net';
import { join } from 'node:path';
import { kitRoot } from './ui-kit.mjs';

const SHADCN = 'shadcn@4.23.1';

const REPO = 'CodevisionX/covi-ui-kit';
// ui-kit package.json 에 engines 가 없어서 ui-kit 이 쓰는 Vite 8 의 요구 판을 기준으로 한다.
const NODE_RANGE = '^20.19.0 || >=22.12.0';
const nodeOk = ([major, minor]) =>
  (major === 20 && minor >= 19) || (major === 22 && minor >= 12) || major > 22;

const rows = [];
const add = (level, name, detail, fix) =>
  rows.push({ level, name, detail, fix });
const run = (command, args, env = {}) =>
  spawnSync(command, args, {
    encoding: 'utf8',
    timeout: 30_000,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', ...env },
  });
const firstLine = (text) => (text ?? '').trim().split('\n')[0] ?? '';

const version = process.versions.node.split('.').map(Number);
add(
  nodeOk(version) ? 'ok' : 'fail',
  'Node.js',
  `${process.versions.node} (필요: ${NODE_RANGE})`,
  'https://nodejs.org 에서 LTS 를 설치해요',
);

const npm = spawnSync('npm -v', { shell: true, encoding: 'utf8' });
add(
  npm.status === 0 ? 'ok' : 'fail',
  'npm·npx',
  npm.status === 0 ? npm.stdout.trim() : '없음',
  'Node.js 를 다시 설치하면 함께 들어와요',
);

const gitVersion = run('git', ['--version']);
add(
  gitVersion.status === 0 ? 'ok' : 'fail',
  'git',
  gitVersion.status === 0 ? gitVersion.stdout.trim() : '없음',
  'https://git-scm.com 에서 설치해요',
);

const ssh = run('git', ['ls-remote', `git@github.com:${REPO}.git`, 'HEAD'], {
  GIT_SSH_COMMAND:
    process.env.GIT_SSH_COMMAND ?? 'ssh -o BatchMode=yes -o ConnectTimeout=10',
});
const sshOk = ssh.status === 0;
add(
  sshOk ? 'ok' : 'info',
  'GitHub SSH',
  sshOk ? 'covi-ui-kit 에 닿아요' : firstLine(ssh.stderr) || '안 됨',
);

const gh = run('gh', ['auth', 'status']);
const ghOk = gh.status === 0;
const https = run('git', [
  ...(ghOk
    ? [
        '-c',
        'credential.helper=',
        '-c',
        'credential.helper=!gh auth git-credential',
      ]
    : []),
  'ls-remote',
  `https://github.com/${REPO}.git`,
  'HEAD',
]);
const httpsOk = https.status === 0;
const tlsBlocked = /SSL|certificate|TLS/i.test(https.stderr ?? '');
add(
  httpsOk ? 'ok' : 'info',
  'GitHub HTTPS',
  httpsOk
    ? `covi-ui-kit 에 닿아요${ghOk ? ' (gh 로그인)' : ''}`
    : tlsBlocked
      ? '인증서 오류. TLS 를 가로채는 망이라 SSH 만 돼요'
      : `${ghOk ? '' : 'gh 로그인 안 됨. '}${firstLine(https.stderr)}`,
);

const cached = existsSync(
  join(kitRoot(), 'registry', 'rules', 'tools', 'covi-kit.mjs'),
);
const kitOk = sshOk || httpsOk || cached;
add(
  kitOk ? 'ok' : 'fail',
  'covi-ui-kit',
  sshOk || httpsOk
    ? `받을 수 있어요(${sshOk ? 'SSH' : 'HTTPS'})${cached ? `, 캐시 ${kitRoot()}` : ''}`
    : cached
      ? `GitHub 에 닿지 않아 캐시 판으로만 해요: ${kitRoot()}`
      : '받을 길이 없어요',
  tlsBlocked
    ? 'SSH 키를 등록해요: ssh-keygen -t ed25519 → gh ssh-key add ~/.ssh/id_ed25519.pub → ssh -T git@github.com'
    : 'gh auth login 으로 로그인하거나 SSH 키를 등록해요. 계정에 CodevisionX/covi-ui-kit 읽기 권한이 있어야 해요',
);

if (cached && existsSync(join(kitRoot(), 'package.json'))) {
  const kit = JSON.parse(readFileSync(join(kitRoot(), 'package.json'), 'utf8'));
  if (kit.engines?.node) add('info', 'ui-kit engines.node', kit.engines.node);
}

let npmRegistry = '';
try {
  const res = await fetch(
    `https://registry.npmjs.org/${SHADCN.replace('@', '/')}`,
    {
      signal: AbortSignal.timeout(10_000),
    },
  );
  npmRegistry = res.ok ? '' : `HTTP ${res.status}`;
} catch (error) {
  npmRegistry = error.cause?.code ?? error.message;
}
add(
  npmRegistry ? 'fail' : 'ok',
  'npm 레지스트리',
  npmRegistry
    ? `registry.npmjs.org 에 닿지 않아요(${npmRegistry})`
    : `registry.npmjs.org 에서 ${SHADCN} 를 받을 수 있어요`,
  'npm install·npx 가 이 주소를 써요. 회사 프록시면 npm config set proxy 를 확인해요',
);

const portFree = (port) =>
  new Promise((resolve) => {
    const server = net.createServer();
    server.once('error', () => resolve(false));
    server.listen(port, '127.0.0.1', () => server.close(() => resolve(true)));
  });
const ephemeral = await portFree(0);
add(
  ephemeral ? 'ok' : 'fail',
  '포트',
  ephemeral
    ? '127.0.0.1 에 빈 포트를 열 수 있어요. 스크립트는 빈 포트를 골라 써요'
    : '127.0.0.1 에 포트를 열 수 없어요',
  '방화벽·보안 프로그램이 localhost 를 막는지 봐요',
);
const busy = [];
for (const port of [4100, 5173]) {
  if (!(await portFree(port))) busy.push(port);
}
if (busy.length)
  add(
    'info',
    '사용 중인 포트',
    `${busy.join(', ')} (스크립트는 이 포트를 쓰지 않으니 끄지 않아도 돼요)`,
  );

const mark = { ok: '✓', fail: '✗', info: '·' };
const lines = rows.map(
  ({ level, name, detail }) => `${mark[level]} ${name}: ${detail}`,
);
const failed = rows.filter((row) => row.level === 'fail');
for (const row of failed)
  if (row.fix) lines.push(`  → ${row.name}: ${row.fix}`);
lines.push(failed.length ? `실패 ${failed.length}개` : '통과');
process.stdout.write(`${lines.join('\n')}\n`);
process.exit(failed.length ? 1 : 0);
