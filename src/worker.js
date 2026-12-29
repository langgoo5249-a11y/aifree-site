// Workers 入口：/api/* 走个人中心接口，其余走静态资源（public/）。
// 与 functions/api/[[route]].js 共用同一套核心逻辑，Pages/Workers 两种部署都可用。
import { register, login, me, checkin, coins, farmHarvest, wheelSpin, getFavorites, putFavorites, getClaimed, putClaimed } from "../functions/_lib/core.js";
import { d1Store, ensureSchema } from "../functions/_lib/d1-store.js";

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
const cookie = (token) =>
  `session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${30 * 24 * 3600}`;
const tokenOf = (req) =>
  (req.headers.get("Cookie") || "").match(/(?:^|;\s*)session=([0-9a-f]+)/)?.[1] || null;

async function handleApi(request, env) {
  const path = new URL(request.url).pathname;
  if (!env.DB) return json({ error: "数据库未绑定，请按 README 绑定 D1 后重新部署" }, 503);
  await ensureSchema(env.DB);
  const store = d1Store(env.DB);
  try {
    if (request.method === "POST" && path === "/api/register") {
      const { email, password } = await request.json();
      const r = await register(store, email, password);
      return json({ user: r.user }, 200, { "Set-Cookie": cookie(r.token) });
    }
    if (request.method === "POST" && path === "/api/login") {
      const { email, password } = await request.json();
      const r = await login(store, email, password);
      return json({ user: r.user }, 200, { "Set-Cookie": cookie(r.token) });
    }
    if (request.method === "POST" && path === "/api/logout") {
      const t = tokenOf(request);
      if (t) await store.deleteSession(t);
      return json({ ok: true }, 200, { "Set-Cookie": "session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0" });
    }
    if (request.method === "GET" && path === "/api/me") {
      const data = await me(store, tokenOf(request));
      return data ? json(data) : json({ error: "未登录" }, 401);
    }
    if (request.method === "POST" && path === "/api/checkin") {
      return json(await checkin(store, tokenOf(request)));
    }
    if (request.method === "POST" && path === "/api/farm/harvest") {
      return json(await farmHarvest(store, tokenOf(request)));
    }
    if (request.method === "POST" && path === "/api/wheel/spin") {
      return json(await wheelSpin(store, tokenOf(request)));
    }
    if (request.method === "GET" && path === "/api/coins") {
      return json(await coins(store, tokenOf(request)));
    }
    if (path === "/api/favorites" && request.method === "GET") {
      return json(await getFavorites(store, tokenOf(request)));
    }
    if (path === "/api/favorites" && request.method === "PUT") {
      const { favorites } = await request.json();
      return json(await putFavorites(store, tokenOf(request), favorites));
    }
    if (path === "/api/claimed" && request.method === "GET") {
      return json(await getClaimed(store, tokenOf(request)));
    }
    if (path === "/api/claimed" && request.method === "PUT") {
      const { claimed } = await request.json();
      return json(await putClaimed(store, tokenOf(request), claimed));
    }
    return json({ error: "接口不存在" }, 404);
  } catch (e) {
    return json({ error: e.message || "服务器错误" }, 400);
  }
}


// 内链枢纽注入（2026-12-15 收录优化）：博客/平台/教程页服务端回链核心页与教程，
// 爬虫在初始 HTML 即可见，解决旧页孤岛、权重不回流核心页的问题。
const HUB_TUTORIALS = [
  ["/tutorial-deepseek","DeepSeek新手教程"],["/tutorial-doubao","豆包新手教程"],
  ["/tutorial-kimi","Kimi新手教程"],["/tutorial-qwen","通义千问新手教程"],
  ["/tutorial-chatgpt","ChatGPT新手教程"],["/tutorial-claude","Claude新手教程"],
  ["/tutorial-gemini","Gemini新手教程"],["/tutorial-cursor","Cursor新手教程"],
  ["/tutorial-codex","Codex新手教程"],["/tutorial-claude-code","Claude Code新手教程"],
  ["/tutorial-workbuddy","WorkBuddy新手教程"],["/tutorial-jimeng","即梦AI新手教程"],
  ["/tutorial-kling","可灵AI新手教程"],["/tutorial-free-quota","免费额度领取全攻略"],
  ["/tutorial-api-first-call","API第一次调用教程"],["/tutorial-siliconflow","硅基流动新手教程"],
];
function hubHtml(path) {
  let h = 0; for (const c of path) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const tuts = Array.from({length: 8}, (_, i) => HUB_TUTORIALS[(h + i * 2) % HUB_TUTORIALS.length])
    .map(([u, t]) => `<a href="${u}">${t}</a>`).join(" · ");
  return `<section class="seo-hub" aria-label="站内导航" style="max-width:1120px;margin:36px auto;padding:22px 18px;background:#fff;border:1px solid #e3e8f5;border-radius:20px;font-family:system-ui,sans-serif">`
    + `<h2 style="margin:0 0 10px;font-size:1.15rem">AI算力站核心入口</h2>`
    + `<p style="line-height:2;margin:0 0 8px"><a href="/">AI导航与免费算力</a> · <a href="/free">免费领AI算力额度</a> · <a href="/deals">算力特惠</a> · <a href="/tools">AI工具箱</a> · <a href="/coins">金币中心</a> · <a href="/api">AI API中转导航与目录</a> · <a href="/tutorials">AI新手教程中心</a> · <a href="/downloads">AI工具下载大全</a> · <a href="/free-api">免费大模型API额度速查</a> · <a href="/chatgpt-plus">ChatGPT Plus值不值得订</a> · <a href="/claude-guide">Claude使用指南</a> · <a href="/ai-skills">AI技能包</a> · <a href="/ai-video">AI视频工具对比</a></p>`
    + `<h3 style="margin:14px 0 8px;font-size:1rem">热门AI新手教程</h3>`
    + `<p style="line-height:2;margin:0">${tuts} · <a href="/tutorials">全部36篇教程</a></p></section>`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const host = url.hostname.toLowerCase();
    // 裸域统一 301 到 www，保留路径与查询串，承接旧站收录权重。
    if (host === "tokenfind.cn") {
      url.protocol = "https:";
      url.hostname = "www.tokenfind.cn";
      return Response.redirect(url.toString(), 301);
    }
    const path = url.pathname;
    // URL 规范化 301：.html 后缀与尾斜杠统一到干净 URL，避免 Google/Bing 重复收录与 307 临时跳转。
    if (request.method === "GET" || request.method === "HEAD") {
      let clean = null;
      if (path === "/index.html" || path === "/index") clean = "/";
      else if (path === "/blog/index.html" || path === "/blog/index" || path === "/blog/") clean = "/blog/guides";
      else if (path.endsWith(".html")) clean = path.slice(0, -5);
      else if (path.length > 1 && path.endsWith("/")) clean = path.slice(0, -1);
      if (clean && clean !== path) {
        url.pathname = clean;
        return Response.redirect(url.toString(), 301);
      }
    }
    const response = path.startsWith("/api/")
      ? await handleApi(request, env)
      : await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    // 安全头与缓存：静态资源长缓存，HTML 保持可验证更新。
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("X-Frame-Options", "SAMEORIGIN");
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (/\.(css|js|png|jpe?g|webp|svg|ico|woff2?)$/i.test(path)) {
      headers.set("Cache-Control", /site-header\.(css|js)$/.test(path) ? "public, max-age=300, stale-while-revalidate=86400" : "public, max-age=604800, stale-while-revalidate=86400");
    }
    // API 接口与预览域名禁止收录，避免重复内容。
    if (host.endsWith(".workers.dev") || path.startsWith("/api/")) {
      headers.set("X-Robots-Tag", "noindex, nofollow");
    }
    // 旧迁移薄页 noindex：309个platform模板页+旧blog拖累抓取与质量信号，核心52页聚焦收录（可逆，删此段即恢复）
    if (path.startsWith("/platform/") || (path.startsWith("/blog/") && path !== "/blog/guides")) {
      headers.set("X-Robots-Tag", "noindex, follow");
    }
    const isHtml = (headers.get("Content-Type") || "").includes("text/html");
    const hubPath = path.startsWith("/blog/") || path.startsWith("/platform/") || path.startsWith("/tutorial-");
    if (request.method === "GET" && response.status === 200 && isHtml && hubPath) {
      headers.delete("Content-Length");
      const res = new Response(response.body, { status: response.status, statusText: response.statusText, headers });
      return new HTMLRewriter()
        .on("body", { element(el) { el.append(hubHtml(path), { html: true }); } })
        .on('meta[name="description"], meta[property="og:description"], meta[property="og:title"], meta[name="twitter:title"], meta[name="twitter:description"]', { element(el) {
          const c = el.getAttribute("content");
          if (c && c.includes("TokenNexus")) el.setAttribute("content", c.replaceAll("TokenNexus", "AI算力站"));
        } })
        .on("title, head, body", { text(chunk) {
          if (chunk.text.includes("TokenNexus") || chunk.text.includes("tokennexus") || chunk.text.includes("API API")) {
            chunk.replace(chunk.text
              .replaceAll("www.tokennexus.com", "www.tokenfind.cn")
              .replaceAll("tokennexus.com", "tokenfind.cn")
              .replaceAll("TokenNexus", "AI算力站")
              .replaceAll("API API", "API"));
          }
        } })
        .transform(res);
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  },
};
