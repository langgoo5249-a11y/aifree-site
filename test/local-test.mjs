// 本地跑通注册登录全流程（内存存储替身，逻辑与生产一致）
// 运行：node test/local-test.mjs
import { register, login, me, checkin, coins, farmHarvest, wheelSpin, getFavorites, putFavorites, getClaimed, putClaimed } from "../functions/_lib/core.js";

function memoryStore() {
  const users = [], sessions = new Map(), ledger = [], orders = [], favs = new Map(), claims = new Map();
  return {
    async getUserByEmail(email) { return users.find((u) => u.email === email) || null; },
    async createUser(email, salt, hash) {
      const u = { id: users.length + 1, email, salt, password_hash: hash };
      users.push(u); return u;
    },
    async createSession(token, userId) { sessions.set(token, userId); },
    async getSessionUser(token) {
      const id = sessions.get(token);
      const u = users.find((x) => x.id === id);
      return u ? { id: u.id, email: u.email } : null;
    },
    async deleteSession(token) { sessions.delete(token); },
    async addCoin(userId, amount, reason, day) { ledger.push({ user_id: userId, amount, reason, day }); },
    async getBalance(userId) {
      return ledger.filter((l) => l.user_id === userId).reduce((s, l) => s + l.amount, 0);
    },
    async hasCheckin(userId, day) {
      return ledger.some((l) => l.user_id === userId && l.reason === "每日打卡" && l.day === day);
    },
    async countLedger(userId, reason, day) {
      return ledger.filter((l) => l.user_id === userId && l.reason === reason && l.day === day).length;
    },
    async listLedger(userId, limit) {
      return ledger.filter((l) => l.user_id === userId).slice(-limit).reverse();
    },
    async listOrders(userId) { return orders.filter((o) => o.user_id === userId); },
    async listFavorites(userId) { return favs.get(userId) || []; },
    async replaceFavorites(userId, list) { favs.set(userId, list); },
    async listClaimed(userId) { return claims.get(userId) || {}; },
    async replaceClaimed(userId, obj) { claims.set(userId, obj); },
    _users: users,
  };
}

const store = memoryStore();
let pass = 0, fail = 0;
const check = (name, cond) => { cond ? pass++ : fail++; console.log(`${cond ? "✓" : "✗"} ${name}`); };

// 注册
const r = await register(store, "Test@Example.com", "password123");
check("注册成功并返回会话", !!r.token && r.user.email === "test@example.com");
check("密码哈希存储非明文", store._users[0].password_hash.length === 64 && !JSON.stringify(store._users[0]).includes("password123"));
// 重复注册拦截
try { await register(store, "test@example.com", "password123"); check("重复注册拦截", false); }
catch { check("重复注册拦截", true); }
// 弱密码拦截
try { await register(store, "a@b.com", "123"); check("弱密码拦截", false); }
catch { check("弱密码拦截", true); }
// 登录：错密码 / 对密码
try { await login(store, "test@example.com", "wrongpass"); check("错密码拦截", false); }
catch { check("错密码拦截", true); }
const l = await login(store, "test@example.com", "password123");
check("登录成功", !!l.token);
// 个人中心：注册奖励 50
let data = await me(store, l.token);
check("个人中心余额含注册奖励50", data.balance === 50 && data.checkedInToday === false);
// 打卡 +10，防重复
const c = await checkin(store, l.token);
check("打卡得10金币余额60", c.gained === 10 && c.balance === 60);
try { await checkin(store, l.token); check("重复打卡拦截", false); }
catch { check("重复打卡拦截", true); }
data = await me(store, l.token);
check("账本两条记录", data.ledger.length === 2 && data.checkedInToday === true);
check("订单占位为空", Array.isArray(data.orders) && data.orders.length === 0);
check("未登录 me 为空", (await me(store, "badtoken")) === null);
// 金币接口
const cn = await coins(store, l.token);
check("coins 接口余额60", cn.balance === 60 && cn.ledger.length === 2);
// 收藏云同步（去重清洗）
await putFavorites(store, l.token, ["DeepSeek 开放平台", "Kimi", "Kimi", ""]);
check("收藏同步去重", JSON.stringify((await getFavorites(store, l.token)).favorites) === JSON.stringify(["DeepSeek 开放平台", "Kimi"]));
// 已领云同步（日期校验）
await putClaimed(store, l.token, { "Kimi": "2026-12-10", "坏数据": "昨天" });
const cl = (await getClaimed(store, l.token)).claimed;
check("已领同步校验日期", cl["Kimi"] === "2026-12-10" && !("坏数据" in cl));
data = await me(store, l.token);
check("me 含收藏与已领", data.favorites.length === 2 && data.claimed["Kimi"] === "2026-12-10");
try { await putFavorites(store, "badtoken", []); check("未登录写收藏拦截", false); }
catch { check("未登录写收藏拦截", true); }

// 农场每日上限 6 次
let farmOk = 0;
for (let i = 0; i < 8; i++) { try { await farmHarvest(store, l.token); farmOk++; } catch {} }
check("农场每日最多收获6次", farmOk === 6);
// 转盘每日上限 3 次
let wheelOk = 0;
for (let i = 0; i < 5; i++) { try { const w = await wheelSpin(store, l.token); if (w.prizeIndex >= 0) wheelOk++; } catch {} }
check("转盘每日最多3次", wheelOk === 3);
try { await wheelSpin(store, "badtoken"); check("未登录转盘拦截", false); }
catch { check("未登录转盘拦截", true); }

console.log(`== ${pass} 通过 / ${fail} 失败 ==`);
process.exit(fail ? 1 : 0);
