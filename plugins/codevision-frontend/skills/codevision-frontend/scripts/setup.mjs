#!/usr/bin/env node
// 빈 폴더에 Covi 프론트 프로젝트를 세팅한다: 뼈대 → @covi/base → 공통 규칙 → 검사.
import { spawnSync } from 'node:child_process';
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { ensureKit } from './ui-kit.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const STARTER = join(HERE, '..', 'assets', 'starter');
// 빈 폴더로 보는 파일. 레포를 막 만들었을 때 생기는 것들이다.
const HARMLESS = new Set([
  '.git',
  '.gitignore',
  '.gitattributes',
  '.editorconfig',
  'README.md',
  'LICENSE',
  '.DS_Store',
  'Thumbs.db',
  '.vscode',
  '.idea',
  '.claude',
  '.omc',
]);
const SHADCN = 'shadcn@4.23.1';
const TOKEN_FILES = [
  'index.css',
  'colors.css',
  'spacing.css',
  'typography.css',
];

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { name: { type: 'string' }, title: { type: 'string' } },
});
const app = resolve(positionals[0] ?? '.');
const say = (...lines) => process.stdout.write(`${lines.join('\n')}\n`);
const stop = (...lines) => {
  say(...lines);
  process.exit(2);
};

mkdirSync(app, { recursive: true });
const entries = readdirSync(app);
const components = join(app, 'components.json');
if (
  existsSync(components) &&
  readFileSync(components, 'utf8').includes('@covi')
) {
  stop(
    `이미 @covi 레지스트리로 세팅된 프로젝트예요: ${app}`,
    '세팅을 다시 하지 않아요. ui-kit 판과 맞추려면 SKILL.md 의 "다. 갱신"을 따라요.',
  );
}
if (existsSync(join(app, 'package.json'))) {
  stop(
    `package.json 이 있는 기존 프로젝트예요: ${app}`,
    '뼈대를 덮지 않아요. references/existing-project.md 를 따라 하나씩 붙여요.',
  );
}
const others = entries.filter((name) => !HARMLESS.has(name));
if (others.length) {
  stop(
    `빈 폴더가 아니에요: ${app}`,
    `  ${others.join(', ')}`,
    '새 폴더를 고르거나, 이 파일들을 어떻게 할지 사람에게 물어요.',
  );
}

const name =
  (values.name ?? basename(app))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'app';
const title = values.title ?? name;
const storageKey = `covi.${name}.color-mode`;
const fill = (text) =>
  text
    .replaceAll('__NAME__', name)
    .replaceAll('__TITLE__', title)
    .replaceAll('__STORAGE_KEY__', storageKey);

const results = [];
const step = (label, ok, detail = '') => {
  results.push({ label, ok, detail });
  say(`${ok ? '✓' : '✗'} ${label}${detail ? ` — ${detail}` : ''}`);
  return ok;
};

// 스킬 레포 안에서 점 파일로 두면 스킬 레포 자신의 git 설정이 되므로 이름을 바꿔 둔다.
const DOTFILES = { gitignore: '.gitignore', gitattributes: '.gitattributes' };
const written = [];
const copyStarter = (from, to) => {
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const source = join(from, entry.name);
    const target = join(to, DOTFILES[entry.name] ?? entry.name);
    if (entry.isDirectory()) {
      mkdirSync(target, { recursive: true });
      copyStarter(source, target);
    } else if (DOTFILES[entry.name] && existsSync(target)) {
      const have = new Set(readFileSync(target, 'utf8').split(/\r?\n/));
      const add = readFileSync(source, 'utf8')
        .split('\n')
        .filter((line) => line && !have.has(line));
      if (add.length) appendFileSync(target, `\n${add.join('\n')}\n`);
    } else {
      writeFileSync(target, fill(readFileSync(source, 'utf8')));
      written.push(target);
    }
  }
};

// Windows 의 npm·npx 는 .cmd 라 셸을 거쳐야 실행된다. 셸이 인자를 다시 읽으므로 쓸 수 있는 글자를 좁혀 둔다.
const sh = (args, extraEnv = {}) => {
  const options = {
    cwd: app,
    stdio: 'inherit',
    env: { ...process.env, ...extraEnv },
  };
  if (process.platform !== 'win32') {
    return spawnSync(args[0], args.slice(1), options).status ?? 1;
  }
  if (args.some((arg) => !/^[\p{L}\p{N}_@./:=,+-]+$/u.test(arg))) {
    say(`Windows 에서 셸로 넘길 수 없는 글자가 있어요: ${args.join(' ')}`);
    return 1;
  }
  return spawnSync(args.join(' '), { ...options, shell: true }).status ?? 1;
};
const node = (args, extraEnv = {}) =>
  spawnSync(process.execPath, args, {
    cwd: app,
    stdio: 'inherit',
    env: { ...process.env, ...extraEnv },
  }).status ?? 1;

copyStarter(STARTER, app);
step('뼈대', true, `제품 이름 ${name}, 테마 저장 키 ${storageKey}`);

// 사내 서버(COVI_KIT_URL)만 쓰면 ui-kit 클론 없이 그 주소로 받고, 판 맞추기와 토큰 바이트 비교는 건너뛴다.
const serverOnly =
  Boolean(process.env.COVI_KIT_URL) && !process.env.COVI_KIT_DIR;
let kit = null;
// 첫 sync 뒤에는 COVI_KIT_DIR 로 같은 클론을 다시 받지 않고 빌드만 해서 띄운다.
const withRegistry = (args) =>
  kit
    ? node([kit.script, 'run', '--', ...args], { COVI_KIT_DIR: kit.dir })
    : sh(args);

try {
  if (!serverOnly) {
    kit = ensureKit();
    if (!step('ui-kit 받기·빌드', node([kit.script, 'sync']) === 0)) {
      throw new Error('ui-kit 을 받거나 빌드하지 못했어요. 위 출력을 봐요.');
    }
  }

  // 판 번호는 세팅하는 날의 ui-kit package.json 을 따른다. 같은 이름의 패키지만 바꾼다.
  if (kit) {
    const kitPackage = JSON.parse(
      readFileSync(join(kit.dir, 'package.json'), 'utf8'),
    );
    const kitVersions = {
      ...kitPackage.devDependencies,
      ...kitPackage.dependencies,
    };
    const pkgPath = join(app, 'package.json');
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
    const changed = [];
    for (const group of ['dependencies', 'devDependencies']) {
      for (const dep of Object.keys(pkg[group])) {
        if (kitVersions[dep] && kitVersions[dep] !== pkg[group][dep]) {
          changed.push(`${dep} ${pkg[group][dep]} → ${kitVersions[dep]}`);
          pkg[group][dep] = kitVersions[dep];
        }
      }
    }
    writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
    step(
      '판 번호를 ui-kit package.json 에 맞춤',
      true,
      changed.join(', ') || '바뀐 것 없음',
    );
  } else {
    step(
      '판 번호',
      true,
      'COVI_KIT_URL 만 있어 ui-kit package.json 을 읽지 않고 뼈대 판을 써요',
    );
  }

  if (!existsSync(join(app, '.git'))) {
    const init = spawnSync('git', ['init', '-q'], { cwd: app });
    step(
      'git init',
      init.status === 0,
      init.status === 0 ? '' : 'git 이 없어 건너뜀',
    );
  }

  if (
    !step(
      'npm install',
      sh(['npm', 'install', '--no-audit', '--no-fund']) === 0,
    )
  ) {
    throw new Error('npm install 이 실패했어요. 위 출력을 봐요.');
  }
  // 제품 이름을 넣으면 줄 길이가 바뀌어 lint 의 포맷 검사에 걸리므로 뼈대에서 쓴 파일만 다시 포맷한다.
  sh([
    'npx',
    'biome',
    'format',
    '--write',
    ...written
      .filter((file) => /\.(tsx?|m?js|json|css)$/.test(file))
      // Windows 의 sh 는 역슬래시를 받지 않으므로 / 로 넘긴다.
      .map((file) => relative(app, file).split(sep).join('/')),
  ]);
  if (
    !step(
      `${SHADCN} add @covi/base`,
      withRegistry(['npx', '-y', SHADCN, 'add', '@covi/base', '--yes']) === 0,
    )
  ) {
    throw new Error('@covi/base 를 받지 못했어요. 위 출력을 봐요.');
  }
  step(
    'AGENTS.md 공통 규칙·CLAUDE.md',
    withRegistry(['node', 'tools/check-ui-kit.mjs', '--write-rules']) === 0,
  );
  step(
    'tools/covi-kit.mjs(@covi/rules)',
    existsSync(join(app, 'tools', 'covi-kit.mjs')),
  );

  if (kit) {
    const kitTokens = join(kit.dir, 'src', 'styles', 'tokens');
    const differ = TOKEN_FILES.filter(
      (file) =>
        !readFileSync(join(app, 'src', 'app', 'styles', 'tokens', file)).equals(
          readFileSync(join(kitTokens, file)),
        ),
    );
    step(
      '토큰 4개 파일이 ui-kit 원본과 바이트까지 같음',
      differ.length === 0,
      differ.join(', '),
    );
  }

  step('npm run check:tokens', sh(['npm', 'run', 'check:tokens']) === 0);
  step(
    'node tools/covi-kit.mjs run -- npm run check:kit',
    (kit
      ? node(['tools/covi-kit.mjs', 'run', '--', 'npm', 'run', 'check:kit'], {
          COVI_KIT_DIR: kit.dir,
        })
      : sh(['npm', 'run', 'check:kit'])) === 0,
  );
  for (const script of ['build', 'test', 'lint']) {
    step(`npm run ${script}`, sh(['npm', 'run', script]) === 0);
  }
} catch (error) {
  say(`✗ ${error.message}`);
  results.push({ label: error.message.split('\n')[0], ok: false });
}

const failed = results.filter((result) => !result.ok);
say(
  '',
  `프로젝트: ${app}`,
  failed.length
    ? `실패 ${failed.length}개: ${failed.map((result) => result.label).join(', ')}`
    : '세팅 통과. 다음은 첫 화면 캡처(scripts/capture.mjs)예요.',
);
process.exit(failed.length ? 1 : 0);
