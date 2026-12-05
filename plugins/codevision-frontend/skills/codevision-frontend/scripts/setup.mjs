#!/usr/bin/env node
// 빈 폴더에 Covi 프론트 프로젝트를 세팅한다: 뼈대 → @covi/base → 공통 규칙 → 검사.
import { spawnSync } from 'node:child_process';
import {
  appendFileSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import {
  kitDir,
  readKitPackage,
  SHADCN,
  shell,
  startRegistry,
} from './kit.mjs';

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

copyStarter(STARTER, app);
mkdirSync(join(app, 'tools'), { recursive: true });
copyFileSync(join(HERE, 'kit.mjs'), join(app, 'tools', 'covi-kit.mjs'));
step('뼈대', true, `제품 이름 ${name}, 테마 저장 키 ${storageKey}`);

// 사내 서버(COVI_KIT_URL)만 쓰면 ui-kit 클론이 없어 판 맞추기와 토큰 바이트 비교를 건너뛴다.
const hasClone = !process.env.COVI_KIT_URL || Boolean(process.env.COVI_KIT_DIR);
const { url, stop: stopRegistry } = await startRegistry();
const env = { ...process.env, COVI_KIT_URL: url };
const sh = (args) =>
  shell(args, { cwd: app, env, stdio: 'inherit' }).status ?? 1;

try {
  // 판 번호는 세팅하는 날의 ui-kit package.json 을 따른다. 같은 이름의 패키지만 바꾼다.
  if (hasClone) {
    const kit = readKitPackage();
    const kitVersions = { ...kit.devDependencies, ...kit.dependencies };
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
    ...written.filter((file) => /\.(tsx?|m?js|json|css)$/.test(file)),
  ]);
  if (
    !step(
      `${SHADCN} add @covi/base`,
      sh(['npx', '-y', SHADCN, 'add', '@covi/base', '--yes']) === 0,
    )
  ) {
    throw new Error('@covi/base 를 받지 못했어요. 위 출력을 봐요.');
  }
  step(
    'AGENTS.md 공통 규칙·CLAUDE.md',
    sh(['node', 'tools/check-ui-kit.mjs', '--write-rules']) === 0,
  );

  if (hasClone) {
    const kitTokens = join(kitDir(), 'src', 'styles', 'tokens');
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

  for (const script of ['check:tokens', 'check:kit', 'build', 'test', 'lint']) {
    step(`npm run ${script}`, sh(['npm', 'run', script]) === 0);
  }
} catch (error) {
  say(`✗ ${error.message}`);
} finally {
  stopRegistry();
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
