#!/usr/bin/env node
// 사내 레지스트리 서버가 생기기 전까지 covi-ui-kit 클론에서 레지스트리를 빌드해 이 PC 에 잠깐 띄운다.
import { spawn, spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  realpathSync,
} from 'node:fs';
import net from 'node:net';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SHADCN = 'shadcn@4.23.1';
const REPO = 'CodevisionX/covi-ui-kit';
const SSH_URL = `git@github.com:${REPO}.git`;
const HTTPS_URL = `https://github.com/${REPO}.git`;
const isWindows = process.platform === 'win32';

const log = (...lines) => process.stderr.write(`${lines.join('\n')}\n`);

export const cacheDir = () => {
  if (isWindows) {
    const base =
      process.env.LOCALAPPDATA ?? join(homedir(), 'AppData', 'Local');
    return join(base, 'covi', 'covi-ui-kit');
  }
  if (process.platform === 'darwin') {
    return join(homedir(), 'Library', 'Caches', 'covi', 'covi-ui-kit');
  }
  const base = process.env.XDG_CACHE_HOME ?? join(homedir(), '.cache');
  return join(base, 'covi', 'covi-ui-kit');
};

export const kitDir = () => process.env.COVI_KIT_DIR ?? cacheDir();

const quote = (arg) => {
  if (/^[\w@%+=:,./^~-]+$/.test(arg)) return arg;
  return isWindows
    ? `"${arg.replace(/"/g, '\\"')}"`
    : `'${arg.replace(/'/g, "'\\''")}'`;
};

// npx·npm 은 Windows 에서 .cmd 라 셸을 거쳐야 돈다. 인자 배열과 shell 을 같이 주면 Node 가 경고하므로 한 줄로 만든다.
export const shell = (args, options = {}) =>
  spawnSync(args.map(quote).join(' '), {
    shell: true,
    encoding: 'utf8',
    ...options,
  });

const git = (args, options = {}) =>
  spawnSync('git', args, {
    encoding: 'utf8',
    ...options,
    env: {
      ...process.env,
      GIT_TERMINAL_PROMPT: '0',
      GIT_SSH_COMMAND:
        process.env.GIT_SSH_COMMAND ??
        'ssh -o BatchMode=yes -o ConnectTimeout=15',
      ...options.env,
    },
  });

const ghLoggedIn = () => {
  const run = spawnSync('gh', ['auth', 'status'], { encoding: 'utf8' });
  return run.status === 0;
};

// gh 로 로그인한 PC 는 git 자격 증명을 따로 두지 않아도 HTTPS 로 비공개 레포에 닿게 한다.
const httpsAuth = () =>
  ghLoggedIn()
    ? [
        '-c',
        'credential.helper=',
        '-c',
        'credential.helper=!gh auth git-credential',
      ]
    : [];

const tail = (text) =>
  (text ?? '')
    .split('\n')
    .filter((line) => line.trim())
    .slice(0, 2)
    .map((line) => `    ${line.trim()}`)
    .join('\n');

const accessHelp = (sshError, httpsError) => {
  const tlsBlocked = /SSL|certificate|TLS/i.test(httpsError);
  const ssh = [
    '  SSH 로 받기(HTTPS 가 막힌 망은 이쪽):',
    '    ssh-keygen -t ed25519',
    '    gh ssh-key add ~/.ssh/id_ed25519.pub   (또는 GitHub 웹 Settings → SSH and GPG keys)',
    '    ssh -T git@github.com                   (처음 한 번 yes, "successfully authenticated" 가 나오면 됨)',
  ];
  const https = [
    '  HTTPS 로 받기:',
    '    gh auth login                           (GitHub.com → HTTPS → 브라우저로 로그인)',
  ];
  return [
    `covi-ui-kit(${REPO}) 을 받지 못했어요. 비공개 레포라 CodevisionX 조직 권한이 있는 GitHub 계정이 필요해요.`,
    `  SSH 시도:\n${tail(sshError)}`,
    `  HTTPS 시도:\n${tail(httpsError)}`,
    '',
    ...(tlsBlocked
      ? [
          'HTTPS 가 인증서 오류로 막혔어요. 회사 방화벽이 TLS 를 가로채는 망으로 보여요. SSH 를 쓰세요.',
          ...ssh,
        ]
      : [...https, ...ssh]),
    '  "Repository not found" 면 계정에 covi-ui-kit 읽기 권한이 없는 거예요. 조직 관리자에게 요청하세요.',
    '  고친 뒤 같은 명령을 다시 돌리면 돼요.',
  ].join('\n');
};

const clone = (dir) => {
  mkdirSync(dirname(dir), { recursive: true });
  log(`covi-ui-kit 을 받는 중: ${dir}`);
  const viaSsh = git(['clone', '-q', '--depth', '1', SSH_URL, dir]);
  if (viaSsh.status === 0) return 'ssh';
  const viaHttps = git([
    ...httpsAuth(),
    'clone',
    '-q',
    '--depth',
    '1',
    HTTPS_URL,
    dir,
  ]);
  if (viaHttps.status === 0) return 'https';
  throw new Error(accessHelp(viaSsh.stderr, viaHttps.stderr));
};

const describe = (dir) =>
  git(['-C', dir, 'log', '-1', '--format=%h %cs %s']).stdout.trim();

// 캐시는 이 스크립트만 쓰는 폴더라 원격 main 과 똑같이 맞춘다. 받지 못하면 있던 판으로 계속한다.
const update = (dir) => {
  const remote = git(['-C', dir, 'remote', 'get-url', 'origin']).stdout.trim();
  const auth = remote.startsWith('https://') ? httpsAuth() : [];
  const fetched = git([
    ...auth,
    '-C',
    dir,
    'fetch',
    '-q',
    '--depth',
    '1',
    'origin',
  ]);
  if (fetched.status !== 0) {
    log(
      `covi-ui-kit 을 갱신하지 못해 캐시에 있던 판으로 계속해요: ${describe(dir)}`,
      tail(fetched.stderr),
    );
    return;
  }
  git(['-C', dir, 'reset', '-q', '--hard', 'FETCH_HEAD']);
};

const build = (dir) => {
  const run = shell(['npx', '-y', SHADCN, 'build'], { cwd: dir });
  if (run.status !== 0) {
    throw new Error(
      `레지스트리 빌드가 실패했어요(${dir} 에서 npx ${SHADCN} build).\n${run.stdout}${run.stderr}`,
    );
  }
  copyFileSync(
    join(dir, 'registry', 'rules', 'covi-rules.md'),
    join(dir, 'public', 'r', 'covi-rules.md'),
  );
};

export const syncKit = () => {
  const dir = kitDir();
  if (process.env.COVI_KIT_DIR) {
    if (!existsSync(join(dir, 'registry.json'))) {
      throw new Error(
        `COVI_KIT_DIR(${dir}) 에 registry.json 이 없어요. covi-ui-kit 클론을 가리켜야 해요.`,
      );
    }
    log(`COVI_KIT_DIR 의 클론을 갱신하지 않고 그대로 써요: ${dir}`);
  } else if (existsSync(join(dir, '.git'))) {
    update(dir);
  } else {
    clone(dir);
  }
  build(dir);
  log(`covi-ui-kit ${describe(dir) || '(git 기록 없음)'}`);
  return dir;
};

export const readKitPackage = (dir = kitDir()) =>
  JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));

export const freePort = () =>
  new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const waitForUrl = async (url, child, seconds = 20) => {
  for (let i = 0; i < seconds * 5; i += 1) {
    if (child.exitCode !== null) return false;
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {}
    await sleep(200);
  }
  return false;
};

// 레지스트리를 띄운다. 이미 COVI_KIT_URL 이 있으면 띄우지 않고 그 주소를 돌려준다.
export const startRegistry = async () => {
  if (process.env.COVI_KIT_URL) {
    return { url: process.env.COVI_KIT_URL.replace(/\/$/, ''), stop: () => {} };
  }
  const dir = syncKit();
  const port = await freePort();
  const url = `http://127.0.0.1:${port}`;
  const child = spawn(
    process.execPath,
    [join(dir, 'tools', 'registry-serve.mjs')],
    {
      cwd: dir,
      env: { ...process.env, PORT: String(port) },
      stdio: ['ignore', 'ignore', 'pipe'],
    },
  );
  let errors = '';
  child.stderr.on('data', (chunk) => {
    errors += chunk;
  });
  const stop = () => {
    if (child.exitCode === null) child.kill();
  };
  process.once('exit', stop);
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) {
    process.once(signal, () => process.exit(signal === 'SIGINT' ? 0 : 1));
  }
  if (!(await waitForUrl(`${url}/r/registry.json`, child))) {
    stop();
    throw new Error(`레지스트리를 띄우지 못했어요(${url}).\n${errors}`);
  }
  log(`레지스트리를 띄웠어요: COVI_KIT_URL=${url}`);
  return { url, stop };
};

const usage = () => {
  log(
    '쓰는 법:',
    '  node kit.mjs run -- <명령…>   레지스트리를 띄우고 COVI_KIT_URL 을 넣어 명령을 돌린 뒤 내려요',
    '  node kit.mjs serve            띄워 두고 Ctrl+C 로 내려요',
    '  node kit.mjs sync             클론·갱신과 빌드만 해요',
    '  node kit.mjs where            캐시 클론 경로를 보여 줘요',
    '',
    '  COVI_KIT_URL 이 있으면 클론·띄우기 없이 그 주소를 써요(사내 서버가 생기면 이 값만 바꿔요).',
    '  COVI_KIT_DIR 을 주면 캐시 대신 그 클론을 갱신하지 않고 그대로 빌드해 써요(ui-kit 을 고치는 중일 때).',
  );
  process.exit(2);
};

const main = async () => {
  const [command, ...rest] = process.argv.slice(2);
  if (command === 'where') {
    process.stdout.write(`${kitDir()}\n`);
    return 0;
  }
  if (command === 'sync') {
    process.stdout.write(`${syncKit()}\n`);
    return 0;
  }
  if (command === 'serve') {
    const { url } = await startRegistry();
    process.stdout.write(`COVI_KIT_URL=${url}\n끝내려면 Ctrl+C\n`);
    await new Promise(() => {});
  }
  if (command === 'run') {
    const args = rest[0] === '--' ? rest.slice(1) : rest;
    if (!args.length) usage();
    const { url, stop } = await startRegistry();
    const run = shell(args, {
      stdio: 'inherit',
      env: { ...process.env, COVI_KIT_URL: url },
    });
    stop();
    return run.status ?? 1;
  }
  usage();
};

const isMain =
  process.argv[1] &&
  realpathSync(process.argv[1]) ===
    realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      log(error.message);
      process.exit(1);
    },
  );
}
