// `npm run lint` 的入口。规则、目录与例外都写在 `.oxlintrc.json`；这里只把 `lint-baseline.json`
// 记下的存量接到 `design-system/*` 规则上：每个文件允许的违规数等于基线，多一条少一条都报错，
// 所以基线只会缩小。修掉存量后用 `npm run lint:baseline` 重写基线，同一个提交带上。
import { defineConfig } from 'oxlint';
import { withBaseline } from 'outtrue';
import config from './.oxlintrc.json' with { type: 'json' };
import baseline from './lint-baseline.json' with { type: 'json' };

// `withBaseline` 只读顶层 `rules`，设计规则在 `overrides` 里，逐块套一遍。
const { $schema: _schema, ...rest } = config;
export default defineConfig({
  ...rest,
  overrides: config.overrides.map((block) => ({ ...block, ...withBaseline({ rules: block.rules }, baseline) })),
});
