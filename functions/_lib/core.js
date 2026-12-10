// 个人中心核心逻辑：注册/登录/会话/金币账本/打卡。
// 存储通过 store 接口注入：生产用 D1（d1-store.js），本地测试用内存实现。
const enc = new TextEncoder();
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (hex) => new Uint8Array(hex.match(/../g).map((h) => parseInt(h, 16)));

export async function hashPassword(password, saltHex) {
  const salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 }, key, 256);
  return { salt: toHex(salt), hash: toHex(bits) };
}

export const newToken = () => toHex(crypto.getRandomValues(new Uint8Array(32)));
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Shanghai" }).format(new Date());
export const CHECKIN_COINS = 10;
export const REGISTER_COINS = 50;
export const FARM_COINS = 15;
export const FARM_DAILY_MAX = 6;   // 每日最多收获 6 次（3 块地 × 2 茬）
export const WHEEL_DAILY_MAX = 3;  // 每日免费转盘 3 次
// 转盘奖格与权重（与首页转盘顺序一致，服务端定奖防改前端刷币）
export const WHEEL_PRIZES = [10, 50, 5, 20, 0, 15, 5, 30];
const WHEEL_WEIGHTS = [16, 4, 18, 10, 16, 14, 18, 6];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function register(store, email, password) {
  email = (email || "").trim().toLowerCase();
  if (!EMAIL_RE.test(email)) throw new Error("邮箱格式不正确");
  if (!password || password.length < 8) throw new Error("密码至少 8 位");
  if (await store.getUserByEmail(email)) throw new Error("该邮箱已注册，请直接登录");
  const { salt, hash } = await hashPassword(password);
  const user = await store.createUser(email, salt, hash);
  await store.addCoin(user.id, REGISTER_COINS, "注册奖励", today());
  const token = newToken();
  await store.createSession(token, user.id);
  return { user: { id: user.id, email }, token };
}

export async function login(store, email, password) {
  email = (email || "").trim().toLowerCase();
  const user = await store.getUserByEmail(email);
  if (!user) throw new Error("邮箱或密码不正确");
  const { hash } = await hashPassword(password || "", user.salt);
  let diff = hash.length ^ user.password_hash.length;
  for (let i = 0; i < hash.length; i++) diff |= hash.charCodeAt(i) ^ (user.password_hash.charCodeAt(i) || 0);
  if (diff) throw new Error("邮箱或密码不正确");
  const token = newToken();
  await store.createSession(token, user.id);
  return { user: { id: user.id, email }, token };
}

export async function me(store, token) {
  if (!token) return null;
  const user = await store.getSessionUser(token);
  if (!user) return null;
  return {
    id: user.id, email: user.email,
    balance: await store.getBalance(user.id),
    checkedInToday: await store.hasCheckin(user.id, today()),
    ledger: await store.listLedger(user.id, 20),
    orders: await store.listOrders(user.id),
    favorites: await store.listFavorites(user.id),
    claimed: await store.listClaimed(user.id),
  };
}

export async function checkin(store, token) {
  const user = token && await store.getSessionUser(token);
  if (!user) throw new Error("请先登录");
  if (await store.hasCheckin(user.id, today())) throw new Error("今天已经打过卡了");
  await store.addCoin(user.id, CHECKIN_COINS, "每日打卡", today());
  return { balance: await store.getBalance(user.id), gained: CHECKIN_COINS };
}

async function requireUser(store, token) {
  const user = token && await store.getSessionUser(token);
  if (!user) throw new Error("请先登录");
  return user;
}
export async function coins(store, token) {
  const user = await requireUser(store, token);
  return { balance: await store.getBalance(user.id),
           checkedInToday: await store.hasCheckin(user.id, today()),
           ledger: await store.listLedger(user.id, 50) };
}
const cleanBrands = (arr) => [...new Set((Array.isArray(arr) ? arr : [])
  .filter((x) => typeof x === "string" && x.trim() && x.length <= 80).map((x) => x.trim()))].slice(0, 200);
export async function getFavorites(store, token) {
  const user = await requireUser(store, token);
  return { favorites: await store.listFavorites(user.id) };
}
export async function putFavorites(store, token, favorites) {
  const user = await requireUser(store, token);
  const list = cleanBrands(favorites);
  await store.replaceFavorites(user.id, list);
  return { favorites: list };
}
export async function getClaimed(store, token) {
  const user = await requireUser(store, token);
  return { claimed: await store.listClaimed(user.id) };
}
export async function putClaimed(store, token, claimed) {
  const user = await requireUser(store, token);
  const obj = {};
  if (claimed && typeof claimed === "object" && !Array.isArray(claimed)) {
    for (const [k, v] of Object.entries(claimed).slice(0, 200)) {
      if (k.trim() && k.length <= 80 && /^\d{4}-\d{2}-\d{2}$/.test(v)) obj[k.trim()] = v;
    }
  }
  await store.replaceClaimed(user.id, obj);
  return { claimed: obj };
}

export async function farmHarvest(store, token) {
  const user = await requireUser(store, token);
  const used = await store.countLedger(user.id, "农场收获", today());
  if (used >= FARM_DAILY_MAX) throw new Error("今日农场收获已达上限（" + FARM_DAILY_MAX + " 次），明天再来");
  await store.addCoin(user.id, FARM_COINS, "农场收获", today());
  return { balance: await store.getBalance(user.id), gained: FARM_COINS,
           farmUsed: used + 1, farmMax: FARM_DAILY_MAX };
}
export async function wheelSpin(store, token) {
  const user = await requireUser(store, token);
  const used = await store.countLedger(user.id, "幸运转盘", today());
  if (used >= WHEEL_DAILY_MAX) throw new Error("今日转盘次数已用完（" + WHEEL_DAILY_MAX + " 次），明天再来");
  const totalW = WHEEL_WEIGHTS.reduce((a, b) => a + b, 0);
  let roll = Math.random() * totalW, idx = 0;
  for (let i = 0; i < WHEEL_WEIGHTS.length; i++) { roll -= WHEEL_WEIGHTS[i]; if (roll <= 0) { idx = i; break; } }
  const gained = WHEEL_PRIZES[idx];
  // 0 金币也记一条账本占次数，防靠不入账绕过每日上限
  await store.addCoin(user.id, gained, "幸运转盘", today());
  return { balance: await store.getBalance(user.id), gained, prizeIndex: idx,
           wheelUsed: used + 1, wheelMax: WHEEL_DAILY_MAX };
}
