# 会员空间平台 · 官网 SEO 技术实现（3110）

Next.js App Router 站点，演示会员空间平台的官网在**元信息、结构化数据、sitemap、robots 与 404** 四方面的技术实现。
仓库内所有空间、活动、会员与联系方式均为**虚构测试数据**，不对应任何真实企业或个人信息。

## 1. 目录结构

```text
repo/
├─ README.md                    本文件：运行、测试、对接点与技术选型
├─ docs/
│  ├─ checks/                   六份真实命令证据日志（首行 # command:，末行 # exit code:）
│  │  ├─ typecheck.log          npx tsc --noEmit
│  │  ├─ lint.log               npm run lint
│  │  ├─ unit.log               npx vitest run
│  │  ├─ build.log              npm run build
│  │  ├─ e2e.log                npx playwright test --reporter=line
│  │  └─ seo-checks.log          node scripts/seo-checks.mjs
│  └─ seo-samples/              四类 JSON-LD 的实际输出样例
│     ├─ organization.json      首页 Organization
│     ├─ about-page.json        关于页 AboutPage
│     ├─ place.json             空间详情 Place
│     └─ event.json             活动详情 Event
└─ site-web/                    Next.js 14 应用（App Router + React 18 + TypeScript）
   ├─ app/
   │  ├─ layout.tsx             根布局，设定 metadataBase
   │  ├─ (site)/layout.tsx      站点外壳：导航与页脚
   │  ├─ (site)/page.tsx        首页，输出 Organization JSON-LD
   │  ├─ (site)/about/          关于页，输出 AboutPage JSON-LD
   │  ├─ (site)/spaces/         空间列表 + 详情（Place JSON-LD、notFound 分支）
   │  ├─ (site)/events/         活动列表 + 详情（Event JSON-LD）
   │  ├─ (site)/visit/          参观预约；visit/manage 为预约管理页（noindex）
   │  ├─ (site)/apply/          入会申请表单桩
   │  ├─ preview/[slug]/        预览页（noindex，仅带 preview_token 时可看草稿）
   │  ├─ not-found.tsx          404 页面，自带 noindex 声明
   │  ├─ sitemap.ts             生成 sitemap.xml
   │  └─ robots.ts              生成 robots.txt
   ├─ components/JsonLd.tsx     统一的 JSON-LD 注入组件（转义 <，防脚本提前闭合）
   ├─ lib/
   │  ├─ site.ts                站点名、站点地址、默认分享图的读取与绝对地址拼接
   │  ├─ types.ts               空间/活动/页面记录的类型定义
   │  ├─ format.ts              日期、容量等展示格式化
   │  ├─ mocks/content.ts       内容接口的 mock 实现（对接点，见第 4 节）
   │  └─ seo/
   │     ├─ metadata.ts         buildMetadata：title/description/canonical/Open Graph
   │     ├─ jsonld.ts           四类结构化数据构造函数
   │     └─ window.ts           sitemap 活动时间窗（-6 个月 ~ +12 个月）计算
   ├─ data/seed.json            虚构种子数据：6 个已发布空间、1 个草稿、6 个页面、6 场活动
   ├─ public/                   默认分享图与空间分享图（脚本生成的纯色 PNG）
   ├─ scripts/
   │  ├─ make-og.mjs            生成分享图 PNG（零依赖，用 node:zlib 手写）
   │  ├─ seo-checks.mjs         自起生产服务并断言的 SEO 检查脚本
   │  └─ collect-checks.mjs     依次执行六条命令并写出 docs/checks/*.log
   └─ tests/
      ├─ unit/                  Vitest 单元测试（metadata/jsonld/sitemap/robots/数据筛选）
      └─ e2e/                   Playwright 端到端测试（seo.spec.ts 覆盖四条验收）
```

## 2. 环境变量

| 变量 | 用途 | 示例 |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_NAME` | 站点名，拼在 title 尾部 | 云栖会员空间 |
| `NEXT_PUBLIC_SITE_URL` | 站点绝对地址，canonical / sitemap / robots 的基准 | https://www.member-space.example |
| `NEXT_PUBLIC_DEFAULT_OG_IMAGE` | 缺省分享图路径 | /og-default.png |

仓库只提交 `.env.example`（演示值），真实取值一律从环境变量读取；本地覆盖时复制成 `.env.local`，该文件已在 `.gitignore` 中。
环境变量缺省时回落到 `lib/site.ts` 中同值的默认常量，因此克隆后不配置也能直接构建与测试；密钥类配置不进仓库。

## 3. 运行与测试

安装依赖（在 `site-web/` 下）：

```powershell
npm install
```

| 命令 | 说明 | 预期结果 |
| --- | --- | --- |
| `npm run dev` | 开发服务器 | 输出 `Ready in` 并监听 3000 |
| `npm run typecheck` | 类型检查 | 无输出，退出码 0 |
| `npm run lint` | ESLint（零警告策略） | 退出码 0 |
| `npm test` | Vitest 单元测试 | `Tests  34 passed (34)` |
| `npm run build` | 生产构建 | `✓ Compiled successfully`，10 个静态页 |
| `npx playwright test` | 端到端测试（自动起生产服务，端口 3100） | `22 passed` |
| `npm run checks` | SEO 断言脚本（自动起生产服务，端口 3110） | `RESULT: 58 checks passed, 0 failed` |
| `npm run collect` | 依次跑上述六项并写 `docs/checks/*.log` | 六份日志末行均为 `# exit code: 0` |

端到端与断言脚本都会自己启动 `next start`，因此跑之前先执行一次 `npm run build`。
端口可用 `PORT` 或脚本参数覆盖；本机 3100/3110 已被占用时请改端口。

## 4. 对接点（mock 说明）

内容层全部收敛在 `site-web/lib/mocks/content.ts`，页面与 sitemap 只依赖这几个函数：

| 函数 | 语义 | 真实后端对接建议 |
| --- | --- | --- |
| `getPublishedPages()` | 全部已发布静态页面（路径、更新时间、变更频率、权重） | GET /api/pages?status=published |
| `getPublishedSpaces()` | 全部已发布空间 | GET /api/spaces?status=published |
| `getSpaceBySlug(slug)` | 按 slug 取已发布空间，未命中返回 null | GET /api/spaces/{slug}，404 时返回 null |
| `resolveSpaceForView(slug, token)` | 详情页取数：未发布空间仅在 token 与记录一致时可见 | 服务端校验预览令牌 |
| `getPublicEvents(from, to)` | 时间窗内的公开活动 | GET /api/events?from=&to=&visibility=public |
| `getEventBySlug(slug)` | 按 slug 取公开活动 | GET /api/events/{slug} |

替换方式：新建 `lib/content/client.ts` 实现同签名函数，把 `lib/mocks/content` 的导入改成它即可，页面、`sitemap.ts`、测试都不需要改动。
种子数据用**相对天数**（`starts_in_days`/`ends_in_days`）而不是绝对日期，保证任意时间跑测试，sitemap 的活动集合都稳定。

## 5. 技术选型说明

- **Next.js 14 App Router**：`generateMetadata`、`app/sitemap.ts`、`app/robots.ts`、`notFound()` 都是该版本的原生能力，不需要额外依赖，也就能保证「真实 404 状态码」而不是前端软跳转。
- **不引入第三方 SEO SDK**：元信息与结构化数据都是几十行纯函数，自己实现可控、可测、无外发请求，符合「不向境外发送数据」的要求。
- **Vitest 做单元、Playwright 做端到端**：单元测试锁定 `buildMetadata`/`jsonld` 的纯函数行为；端到端测试从 HTTP 层验证状态码、canonical 数量、sitemap 集合与 robots 规则，避免只测实现不测结果。
- **动态渲染详情页**：详情页用 `export const dynamic = 'force-dynamic'`，保证 404 与 noindex 在每次请求时按真实数据判定；静态页在构建期定型，减少运行时开销。
- **sitemap 时间窗**：活动只纳入「过去 6 个月 ~ 未来 12 个月」，由 `lib/seo/window.ts` 统一计算，页面与测试共用同一份逻辑，避免两处口径漂移。

## 6. 验收对照

| 验收项 | 实现位置 | 证据 |
| --- | --- | --- |
| 每页恰好 1 个 canonical、description 非空 | `lib/seo/metadata.ts` + 各页 `generateMetadata` | e2e AC1（10 条公开路由）、seo-checks AC1 |
| sitemap.xml 覆盖全部已发布空间与公开活动 | `app/sitemap.ts` + `lib/mocks/content.ts` | e2e AC2、seo-checks AC2（15 条 URL） |
| 不存在的空间返回真实 404 | `app/(site)/spaces/[slug]/page.tsx` 的 `notFound()` | e2e AC3、seo-checks AC3（每个目标连访 3 次） |
| /visit/manage 与预览页 noindex、robots.txt Disallow | `app/(site)/visit/manage/`、`app/preview/[slug]/`、`app/robots.ts` | e2e AC4、seo-checks AC4 |

## 7. 虚构数据声明

`data/seed.json` 中的空间名、活动名、地址、联系电话、邮箱、示例排期全部为虚构，仅用于演示与测试；页面页脚也标注了这一点。
