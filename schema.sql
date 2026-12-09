-- AI算力站二期个人中心 D1 建表
-- 执行：wrangler d1 execute aifree-db --remote --file=schema.sql
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,  -- PBKDF2-SHA256, 100000 次迭代，不存明文
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS coin_ledger (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  amount INTEGER NOT NULL,      -- 正数入账，负数支出；余额 = SUM(amount)
  reason TEXT NOT NULL,         -- 注册奖励 / 每日打卡 / 后续任务
  day TEXT NOT NULL,            -- YYYY-MM-DD，打卡防重
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ledger_user ON coin_ledger(user_id, id DESC);
-- 订单占位：充值/会员订单三期合规渠道上架后启用，当前不接支付
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  title TEXT NOT NULL,
  amount INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT '筹备中',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
