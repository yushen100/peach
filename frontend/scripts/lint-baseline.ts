// 重写 `lint-baseline.json`：让 `design-system/*` 规则不看基线报出全部存量，再按「规则 → 文件 → 条数」记下。
// 修掉存量或升级 outtrue 之后跑；用法：npm run lint:baseline
import { spawnSync } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const frontend = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const run = (script, args, options) => spawnSync(process.execPath, [resolve(frontend, 'node_modules', script), ...args],
  { cwd: frontend, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, ...options });

// 有存量时 oxlint 以 1 退出，报告仍完整写在 stdout；只有没产出报告才算失败。
const report = run('oxlint/bin/oxlint', ['-c', 'oxlint.config.ts', 'src', 'test', 'e2e', '-f', 'json'],
  { env: { ...process.env, OUTTRUE_BASELINE: 'off' } });
if (!report.stdout.trimStart().startsWith('{')) {
  process.stderr.write(report.stderr || report.stdout);
  process.exit(1);
}
const written = run('outtrue/baseline.mjs', ['lint-baseline.json'], { input: report.stdout, stdio: ['pipe', 'inherit', 'inherit'] });
process.exit(written.status ?? 1);
