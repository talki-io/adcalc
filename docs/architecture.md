# 架构说明

## 分层

```text
types → config → domain → services → store → features → app
                    shared（通用组件与工具，供 services 及右侧各层使用）
```

右侧可以引用左侧，反过来不行。规则写在 `eslint.config.js`，违反时 `npm run lint` 会报错。

| 层         | 职责                               | 约束                              |
| ---------- | ---------------------------------- | --------------------------------- |
| `types`    | 工作区的数据结构                   | 不引用其他层                      |
| `config`   | 参数定义、默认数据、阈值、环境变量 | 不含计算逻辑                      |
| `domain`   | 公式与判定                         | 纯函数，不依赖 React 与浏览器 API |
| `services` | 与外部打交道：HTTP、本地存储、AI   | 不依赖 React                      |
| `store`    | 当前工作区状态，唯一的修改入口     | 每次修改后写入存储                |
| `shared`   | 通用组件、格式化、数字解析         | 不了解具体业务状态                |
| `features` | 业务模块页面                       | 模块之间不互相引用                |
| `app`      | 应用外壳、路由表、全局样式         |                                   |

## 数据流

```text
输入框 → store 的修改方法 → 更新状态并写入 localStorage
                               ↓
页面读取状态 → 调用 domain 函数算出指标 → 显示
```

状态里只保存用户输入，所有指标在渲染时计算，不存在「输入改了、结果没更新」的情况。

外观偏好（跟随系统、浅色、深色）单独存放在 `themeStore` 与 `preferencesRepository`，不属于工作区，不随配置导出，恢复默认数据时也不变。

每一行数据在运行时带有 `id`，写入存储和导出时会去掉。导出文件的字段与原版工具一致（见文末），两边可以互相导入。

## 参数统一管理

- `config/params.ts`：每个参数的名称、说明、单位、步长、后备值与最小值。界面渲染、输入解析、导入校验都读取这一份定义。
- `config/thresholds.ts`：转化率分档、止损金额、CPC 与客单价经验线、出价倍数。
- `config/defaults.ts`：初始数据与新增行的默认值。
- `config/app.ts`：应用名称、存储键、提示停留时间、列表每页行数。
- `config/env.ts`：环境变量的唯一读取位置，启动时校验。

## 接口统一管理

- `services/http/endpoints.ts`：所有接口路径。
- `services/http/client.ts`：唯一的请求出口，处理超时、取消、错误分类（`ApiError.kind`）和响应校验。
- `services/storage/workspaceRepository.ts`：工作区读写。以后改为云端保存时替换这里的实现。

## 接入 AI 分析

目前已经具备：

- `domain/snapshot.ts`：把输入与计算结果整理成一份数据。指标由程序算好，模型只负责解读。
- `services/ai/contract.ts`：请求与响应的结构。
- `services/ai/analysisService.ts`：`requestAnalysis()` 发起请求，`isAnalysisAvailable()` 判断是否已配置后端。

还需要做的：

1. 部署一个服务端，实现 `POST /ai/analysis`。模型密钥只放在服务端。

   请求：

   ```json
   {
     "scope": "diagnosis",
     "snapshot": { "diagnosis": { "reference": "方案 3", "adsets": [] } },
     "question": "哪个广告组应该先关？"
   }
   ```

   响应：

   ```json
   {
     "summary": "整体结论",
     "findings": [{ "tone": "bad", "title": "示例组 1 超过保本线", "detail": "说明与建议" }]
   }
   ```

   `scope` 可取 `sku`、`funnel`、`cpc`、`diagnosis`，`snapshot` 只包含对应模块的数据。无法计算的指标（例如目标 CPA 为负时的转化率）在 JSON 中为 `null`。

2. 设置 `VITE_API_BASE_URL`。
3. 新建 `src/features/ai/`，用 `isAnalysisAvailable()` 决定是否显示入口。模块之间不互相引用，因此由 `app` 层把它放进页面。

## 与原版的差异

计算口径移植自一个单页 HTML 测算工具，下称原版。公式、默认数值、输入容错与诊断规则和它一致，界面与文案是重新编写的。以下行为有意不同：

- 删除排在前面的定价方案后，盯盘诊断仍对照原来选中的方案。原版按位置记录，会悄悄换成下一个方案。
- 诊断结论显示实际生效的止损金额，即 $26 与保本 CPA 中较小的一个。原版固定写 $26。
- 广告组有花费但没有点击和加购时，在到达止损线之前显示黄色提醒。原版把它当作点击便宜，显示绿色。
- 离开输入框后显示实际参与计算的值。例如清空汇率后，原版输入框保持空白，但按 7.2 计算。
- 导入文件会逐项校验，内容有误时说明是哪个字段，并保留现有数据。
- 列表超出每页行数后分页显示，新增后自动翻到新行所在的页。原版全部显示在一页。
- 本地存储不可用时会提示，原版不提示。
