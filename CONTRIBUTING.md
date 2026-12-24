# 贡献指南

## 开发流程

1. 从 `main` 新建分支，例如 `feat/export-csv`、`fix/cpm-rounding`。
2. 修改代码并补充测试。
3. 提交前确认以下命令全部通过，CI 也会执行同样的检查：

   ```bash
   npm run format:check
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```

4. 发起 Pull Request，说明改了什么、为什么改。

提交信息使用 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/)，例如 `fix: 修正频次为 0 时的 CPM`。

## 代码放在哪里

| 要改的内容                 | 位置                             |
| -------------------------- | -------------------------------- |
| 参数的名称、单位、取值范围 | `src/config/params.ts`           |
| 预警阈值、出价倍数         | `src/config/thresholds.ts`       |
| 默认数据、新增行的初始值   | `src/config/defaults.ts`         |
| 列表每页行数               | `src/config/app.ts`              |
| 计算公式、判定规则         | `src/domain/`                    |
| 后端接口地址               | `src/services/http/endpoints.ts` |
| 某个模块的界面             | `src/features/<模块>/`           |
| 颜色、圆角、阴影、动画曲线 | `src/app/styles/tokens.css`      |
| 图标                       | `src/shared/ui/Icon.tsx`         |
| 新增模块的导航与路由       | `src/app/routes.tsx`             |

分层依赖由 ESLint 检查，规则见[架构说明](docs/architecture.md)。

## 修改计算逻辑

`src/domain/__fixtures__/reference-results.json` 是一组基准结果，保证计算口径不被意外改变。结论只比对标识（`code`）和颜色，文案可以直接修改。如果是有意调整公式，请在 PR 中写明原因，并同步更新基准文件与指标说明。
