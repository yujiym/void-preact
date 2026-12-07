import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import upstream from '../../upstream.json' with { type: 'json' };
import manifest from '../../packages/preact/package.json' with { type: 'json' };
import tools from '../../tsconfig.tools.json' with { type: 'json' };

const root = fileURLToPath(new URL('../../', import.meta.url));
const tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
const read = (path: string) => readFileSync(join(root, path), 'utf8');

test('every manifest pins the exact supported preact, preact-render-to-string and void', () => {
  const pins: Record<string, string> = {
    preact: manifest.peerDependencies.preact,
    'preact-render-to-string': manifest.peerDependencies['preact-render-to-string'],
    void: upstream.tag.replace(/^v/, ''),
  };
  assert.equal(manifest.peerDependencies.void, pins.void, 'packages/preact peers on the pinned upstream void');
  for (const path of tracked.filter((file) => file.endsWith('package.json') && !file.startsWith('upstream/'))) {
    const json = JSON.parse(read(path)) as Record<string, Record<string, string> | undefined>;
    for (const field of ['dependencies', 'devDependencies', 'peerDependencies']) {
      for (const [name, version] of Object.entries(pins)) {
        const declared = json[field]?.[name];
        if (declared !== undefined) assert.equal(declared, version, `${path} ${field}.${name}`);
      }
    }
  }
});

test('handwritten tooling is TypeScript checked by tsconfig.tools.json', () => {
  const javascript = tracked.filter((file) => /^(tools|test)\/.*\.[cm]?js$/.test(file) && !file.startsWith('test/fixtures/react-stub/'));
  assert.deepEqual(javascript, [], 'only the react-stub dependency packages stay JavaScript');
  const globs = tools.include.map((glob) => new RegExp(`^${glob.replaceAll('.', '\\.').replaceAll('*', '[^/]*')}$`));
  const tooling = tracked.filter((file) => /^(tools|test\/comparison)\/.*\.ts$/.test(file)
    && !file.startsWith('tools/port/overlay/') && !file.startsWith('test/comparison/app/'));
  assert.deepEqual(tooling.filter((file) => !globs.some((glob) => glob.test(file))), [], 'add new tooling directories to tsconfig.tools.json');
});

test('docs/API.md lists every unsupported API and runtime addition', () => {
  const api = read('docs/API.md');
  const additions = /const ADDITIONS = \[([^\]]*)\]/.exec(read('packages/preact/test/preact/api-surface.test.ts'))?.[1];
  const unsupported = /const apiAvailability = \[([^\]]*)\]/.exec(read('test/comparison/report.ts'))?.[1];
  assert.ok(additions && unsupported);
  for (const name of [...additions.matchAll(/'(\w+)'/g), ...unsupported.matchAll(/'(\w+)'/g)].map((match) => match[1])) {
    assert.match(api, new RegExp(`\`${name}\``), `docs/API.md does not mention ${name}`);
  }
});

const slug = (heading: string) => heading.trim().toLowerCase().replace(/[^\w\- ]/g, '').replaceAll(' ', '-');

test('relative Markdown links resolve', () => {
  const docs = tracked.filter((file) => file.endsWith('.md') && !file.startsWith('upstream/'));
  for (const doc of docs) {
    for (const [, target] of read(doc).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/.test(target)) continue;
      const [path, anchor] = target.split('#');
      const file = path ? relative(root, join(root, dirname(doc), path)) : doc;
      assert.ok(existsSync(join(root, file)), `${doc} links to missing ${target}`);
      if (anchor) {
        const headings = [...read(file).matchAll(/^#+ (.+)$/gm)].map((match) => slug(match[1]));
        assert.ok(headings.includes(anchor), `${doc} links to missing heading ${target}`);
      }
    }
  }
});
