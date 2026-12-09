// Pages Functions 入口：/api/register /api/login /api/logout /api/me /api/checkin
// 需要 D1 绑定 DB（见 README 绑定说明）。充值/订单为占位，不接支付。
import { register, login, me, checkin } from "../_lib/core.js";
import { d1Store } from "../_lib/d1-store.js";

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status, headers: { "Content-Type": "application/json; charset=utf-8", ...headers },
  });
const cookie = (token) =>
  `session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${30 * 24 * 3600}`;
const tokenOf = (req) =>
  (req.headers.get("Cookie") || "").match(/(?:^|;\s*)session=([0-9a-f]+)/)?.[1] || null;

export async function onRequest(context) {
  const { request, env } = context;
  const path = new URL(request.url).pathname;
  if (!env.DB) return json({ error: "数据库未绑定，请按 README 绑定 D1" }, 503);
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
    return json({ error: "接口不存在" }, 404);
  } catch (e) {
    return json({ error: e.message || "服务器错误" }, 400);
  }
}
