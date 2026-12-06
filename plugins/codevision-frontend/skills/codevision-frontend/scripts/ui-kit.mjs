#!/usr/bin/env node
// covi-ui-kit 을 캐시 폴더에 받아 두고, 그 클론 안의 레지스트리 스크립트(registry/rules/tools/covi-kit.mjs) 경로를 찍는다.
// 갱신·빌드·띄우기는 그 스크립트가 한다. 여기서는 처음 받는 일만 한다.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = 'CodevisionX/covi-ui-kit';
const SCRIPT = join('registry', 'rules', 'tools', 'covi-kit.mjs');

// covi-kit.mjs 의 캐시 위치와 같아야 한다.
export const kitRoot = () => {
  if (process.env.COVI_KIT_DIR) return process.env.COVI_KIT_DIR;
  if (process.platform === 'win32') {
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

const git = (args) =>
  spawnSync('git', args, {
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_TERMINAL_PROMPT: '0',
      GIT_SSH_COMMAND:
        process.env.GIT_SSH_COMMAND ??
        'ssh -o BatchMode=yes -o ConnectTimeout=15',
    },
  });

const ghAuth = () =>
  spawnSync('gh', ['auth', 'status'], { encoding: 'utf8' }).status === 0
    ? [
        '-c',
        'credential.helper=',
        '-c',
        'credential.helper=!gh auth git-credential',
      ]
    : [];

const firstLines = (text) =>
  (text ?? '')
    .split('\n')
    .filter((line) => line.trim())
    .slice(0, 2)
    .map((line) => `    ${line.trim()}`)
    .join('\n');

const cloneHelp = (sshError, httpsError) =>
  [
    `${REPO} 를 받지 못했어요. 비공개 레포라 CodevisionX 조직 권한이 있는 GitHub 계정이 필요해요.`,
    `  SSH 시도:\n${firstLines(sshError)}`,
    `  HTTPS 시도:\n${firstLines(httpsError)}`,
    /SSL|certificate|TLS/i.test(httpsError)
      ? '  HTTPS 가 인증서 오류로 막혔어요. TLS 를 가로채는 망으로 보여요. SSH 키를 등록하세요: ssh-keygen -t ed25519 → gh ssh-key add ~/.ssh/id_ed25519.pub → ssh -T git@github.com'
      : '  gh auth login 으로 로그인하거나 SSH 키를 등록하세요. "Repository not found" 면 계정에 읽기 권한이 없는 거예요.',
    '  자세한 것은 references/troubleshooting.md 에 있어요.',
  ].join('\n');

const clone = (dir) => {
  mkdirSync(dirname(dir), { recursive: true });
  process.stderr.write(`covi-ui-kit 을 받는 중: ${dir}\n`);
  const viaSsh = git([
    'clone',
    '-q',
    '--depth',
    '1',
    `git@github.com:${REPO}.git`,
    dir,
  ]);
  if (viaSsh.status === 0) return;
  const viaHttps = git([
    ...ghAuth(),
    'clone',
    '-q',
    '--depth',
    '1',
    `https://github.com/${REPO}.git`,
    dir,
  ]);
  if (viaHttps.status === 0) return;
  throw new Error(cloneHelp(viaSsh.stderr, viaHttps.stderr));
};

// 클론이 없으면 받고, 레지스트리 스크립트가 아직 없는 옛 클론이면 원격 main 으로 맞춘다.
export const ensureKit = () => {
  const dir = kitRoot();
  if (process.env.COVI_KIT_DIR) {
    if (!existsSync(join(dir, SCRIPT))) {
      throw new Error(`COVI_KIT_DIR(${dir}) 에 ${SCRIPT} 가 없어요.`);
    }
    return { dir, script: join(dir, SCRIPT) };
  }
  if (!existsSync(join(dir, '.git'))) clone(dir);
  if (!existsSync(join(dir, SCRIPT))) {
    const remote = git(['-C', dir, 'remote', 'get-url', 'origin']).stdout;
    const auth = remote.startsWith('https://') ? ghAuth() : [];
    git([...auth, '-C', dir, 'fetch', '-q', '--depth', '1', 'origin']);
    git(['-C', dir, 'reset', '-q', '--hard', 'FETCH_HEAD']);
  }
  if (!existsSync(join(dir, SCRIPT))) {
    throw new Error(
      `${dir} 에 ${SCRIPT} 가 없어요. covi-ui-kit main 에 레지스트리 스크립트가 들어간 판인지 봐요.`,
    );
  }
  return { dir, script: join(dir, SCRIPT) };
};

const isMain =
  process.argv[1] &&
  realpathSync(process.argv[1]) ===
    realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  try {
    process.stdout.write(`${ensureKit().script}\n`);
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    process.exit(1);
  }
}
