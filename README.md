# AdCalc

[![CI](https://github.com/talki-io/adcalc/actions/workflows/ci.yml/badge.svg)](https://github.com/talki-io/adcalc/actions/workflows/ci.yml)

独立站盈利与 Meta 广告测算工作台。算清每个 SKU 的保本 CPA，倒推漏斗各环节要做到什么水平，并判断广告组该继续跑还是关停。

![SKU 利润与竞价阶梯](docs/images/sku.png)

## 功能

| 模块       | 用途                                                            |
| ---------- | --------------------------------------------------------------- |
| SKU 利润   | 计算每个 SKU 的利润与保本 CPA，生成 Cost Cap / Bid Cap 出价建议 |
| 漏斗推演   | 对比多个定价方案的保本线、盈利线，以及加购和结账成本上限        |
| CPC 敏感度 | 比较不同市场与素材的 CPC 对转化率门槛的影响                     |
| 盯盘诊断   | 填入广告组实测数据，自动给出诊断结论                            |
| 指标说明   | 27 项指标的公式与解释，支持检索                                 |

所有计算都在浏览器内完成，数据自动保存在本机，也可以导出为 JSON 备份或迁移。

## 开始使用

需要 Node.js 24.15 或更高版本。

```bash
git clone https://github.com/talki-io/adcalc.git
cd adcalc
npm install
npm run dev
```

| 命令                | 作用                     |
| ------------------- | ------------------------ |
| `npm run dev`       | 启动开发服务器           |
| `npm run build`     | 构建到 `dist/`           |
| `npm run preview`   | 本地预览构建产物         |
| `npm test`          | 运行测试                 |
| `npm run typecheck` | 类型检查                 |
| `npm run lint`      | 代码检查，含分层依赖规则 |
| `npm run format`    | 统一代码格式             |

## 部署

`dist/` 是纯静态文件，可以直接放到 Vercel、Netlify、GitHub Pages 或任意子目录，不需要配置路由重写。

## 配置

| 环境变量            | 说明                                                |
| ------------------- | --------------------------------------------------- |
| `VITE_API_BASE_URL` | 后端服务地址。留空时以纯本地模式运行，AI 分析不可用 |

复制 `.env.example` 为 `.env.local` 后修改。`VITE_` 开头的变量会打包进前端代码，不要存放密钥。

## 项目结构

```text
src/
├── types/      数据结构定义
├── config/     参数定义、默认数据、业务阈值、环境变量
├── domain/     计算公式与判定规则（纯函数，不依赖 React）
├── services/   HTTP 请求、本地存储、AI 分析接口
├── store/      应用状态
├── shared/     通用组件与工具函数
├── features/   各业务模块页面
└── app/        入口、路由、全局样式
```

各层职责、依赖方向以及如何接入 AI，见[架构说明](docs/architecture.md)。

## 参与贡献

见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 许可证

[MIT](LICENSE)
