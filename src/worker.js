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
    const response = path.startsWith("/api/")
      ? await handleApi(request, env)
      : await env.ASSETS.fetch(request);
    // 预览域名禁止收录，避免与正式域 www.tokenfind.cn 重复内容。
    if (host.endsWith(".workers.dev")) {
      const headers = new Headers(response.headers);
      headers.set("X-Robots-Tag", "noindex, nofollow");
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }
    return response;
  },
};
