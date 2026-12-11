import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), '..');
const OUT_DIR = join(root, '..', 'docs', 'checks');
mkdirSync(OUT_DIR, { recursive: true });

const CHECKS = [
  { name: 'typecheck', command: 'npx tsc --noEmit', args: [] },
  { name: 'lint', command: 'npm run lint', args: [] },
  { name: 'unit', command: 'npx vitest run' },
  { name: 'build', command: 'npm run build' },
  { name: 'e2e', command: 'npx playwright test --reporter=line' },
  { name: 'seo-checks', command: 'node scripts/seo-checks.mjs' },
];

const ENV = { ...process.env, FORCE_COLOR: '0', NO_COLOR: '1', CI: '1' };
const failures = [];

for (const check of CHECKS) {
  const started = Date.now();
  const result = spawnSync(check.command, {
    shell: true,
    cwd: root,
    env: ENV,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
  const body = ((result.stdout ?? '') + (result.stderr ?? ''))
    .replace(/\u001b\[[0-9;]*m/g, '')
    .replace(/\r\n/g, '\n')
    .trimEnd();
  const code = result.status ?? 1;
  const file = join(OUT_DIR, check.name + '.log');
  writeFileSync(file, '# command: ' + check.command + '\n' + body + '\n# exit code: ' + code + '\n', 'utf8');
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.log(check.name.padEnd(11) + ' exit=' + code + ' ' + seconds + 's -> docs/checks/' + check.name + '.log');
  if (code !== 0) failures.push(check.name);
}

if (failures.length > 0) {
  console.log('FAILED: ' + failures.join(', '));
  process.exit(1);
}
console.log('ALL 6 CHECKS PASSED');
