# AI算力站
免费领算力、会员/API、教程、金币任务。静态站，Cloudflare Pages自动部署（连接本仓库，构建输出目录 public）。
## 路线图
- 一期：静态内容站（当前），GEO友好：llms.txt、robots、结构化数据、语义化HTML
- 二期：个人中心（注册登录、手机号绑定、金币账户、打卡任务）——Cloudflare Pages Functions + D1/KV
- 三期：充值与订单（合规渠道上架后接入支付）、会员/API交付
## 合规
代充/API转售仅在正规合作渠道确认后上架；免费额度以各平台官方为准。

## 二期个人中心（已实现，待绑 D1 上线）
- 前端：`public/account.html`（注册/登录/金币余额/每日打卡/账本/订单占位，与站内视觉统一）
- 接口：`src/worker.js`（Workers 入口，/api/* 处理、其余静态资源）与 `functions/api/[[route]].js`（Pages Functions 备用）共用核心逻辑— POST /api/register、/api/login、/api/logout、/api/checkin，GET /api/me、/api/coins，GET/PUT /api/favorites、/api/claimed（收藏/已领云同步）
- 核心逻辑：`functions/_lib/core.js`（邮箱+密码，PBKDF2-SHA256 哈希+盐存储，HttpOnly 会话 Cookie；注册送 50 金币，打卡 +10/日）
- 存储：`functions/_lib/d1-store.js`（D1），建表 `schema.sql`（users/sessions/coin_ledger/favorites/claimed/orders；会话 30 天过期）
- 本地验证：`node test/local-test.mjs`（内存替身跑通注册登录全流程，12 项断言）
- 充值/订单：占位，不接支付；三期合规渠道上架后再接

### D1 绑定步骤（老大/运维在 Cloudflare 后台或 wrangler 执行）
1. 建库：`wrangler d1 create aifree-db`，记下返回的 database_id
2. 取消 `wrangler.toml` 里 main、assets binding、d1_databases 注释，把 `REPLACE_WITH_D1_DATABASE_ID` 换成真实 ID
3. 建表：`wrangler d1 execute aifree-db --remote --file=schema.sql`
4. 推送仓库自动部署；部署后访问 /account.html 注册验证
   （若用 Pages 控制台部署，也可在 Pages 项目 Settings → Functions → D1 database bindings 添加绑定名 DB）
