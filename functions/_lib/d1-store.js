// D1 存储实现。绑定名 DB，建表见仓库根目录 schema.sql。

let schemaReady = null;
export function ensureSchema(db) {
  if (!schemaReady) {
    const stmts = [
      "CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, salt TEXT NOT NULL, password_hash TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
      "CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id), created_at TEXT NOT NULL DEFAULT (datetime('now')), expires_at TEXT NOT NULL DEFAULT (datetime('now', '+30 days')))",
      "CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)",
      "CREATE TABLE IF NOT EXISTS coin_ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id), amount INTEGER NOT NULL, reason TEXT NOT NULL, day TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')))",
      "CREATE INDEX IF NOT EXISTS idx_ledger_user ON coin_ledger(user_id, id DESC)",
      "CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id), title TEXT NOT NULL, amount INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT '筹备中', created_at TEXT NOT NULL DEFAULT (datetime('now')))",
      "CREATE TABLE IF NOT EXISTS favorites (user_id INTEGER NOT NULL REFERENCES users(id), brand TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (user_id, brand))",
      "CREATE TABLE IF NOT EXISTS claimed (user_id INTEGER NOT NULL REFERENCES users(id), brand TEXT NOT NULL, claimed_on TEXT NOT NULL, PRIMARY KEY (user_id, brand))",
    ];
    schemaReady = db.batch(stmts.map((q) => db.prepare(q))).catch((e) => { schemaReady = null; throw e; });
  }
  return schemaReady;
}

export function d1Store(db) {
  return {
    async getUserByEmail(email) {
      return db.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
    },
    async createUser(email, salt, hash) {
      const r = await db.prepare(
        "INSERT INTO users (email, salt, password_hash) VALUES (?, ?, ?) RETURNING id, email"
      ).bind(email, salt, hash).first();
      return r;
    },
    async createSession(token, userId) {
      await db.prepare("INSERT INTO sessions (token, user_id) VALUES (?, ?)").bind(token, userId).run();
    },
    async getSessionUser(token) {
      return db.prepare(
        "SELECT u.id, u.email FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > datetime('now')"
      ).bind(token).first();
    },
    async deleteSession(token) {
      await db.prepare("DELETE FROM sessions WHERE token = ?").bind(token).run();
    },
    async addCoin(userId, amount, reason, day) {
      await db.prepare(
        "INSERT INTO coin_ledger (user_id, amount, reason, day) VALUES (?, ?, ?, ?)"
      ).bind(userId, amount, reason, day).run();
    },
    async getBalance(userId) {
      const r = await db.prepare(
        "SELECT COALESCE(SUM(amount), 0) AS balance FROM coin_ledger WHERE user_id = ?"
      ).bind(userId).first();
      return r.balance;
    },
    async hasCheckin(userId, day) {
      const r = await db.prepare(
        "SELECT id FROM coin_ledger WHERE user_id = ? AND reason = '每日打卡' AND day = ?"
      ).bind(userId, day).first();
      return !!r;
    },
    async countLedger(userId, reason, day) {
      const r = await db.prepare(
        "SELECT COUNT(*) AS n FROM coin_ledger WHERE user_id = ? AND reason = ? AND day = ?"
      ).bind(userId, reason, day).first();
      return r.n;
    },
    async listLedger(userId, limit) {
      const r = await db.prepare(
        "SELECT amount, reason, day, created_at FROM coin_ledger WHERE user_id = ? ORDER BY id DESC LIMIT ?"
      ).bind(userId, limit).all();
      return r.results;
    },
    async listFavorites(userId) {
      const r = await db.prepare(
        "SELECT brand FROM favorites WHERE user_id = ? ORDER BY created_at, brand"
      ).bind(userId).all();
      return r.results.map((x) => x.brand);
    },
    async replaceFavorites(userId, brands) {
      const stmts = [db.prepare("DELETE FROM favorites WHERE user_id = ?").bind(userId),
        ...brands.map((b) => db.prepare(
          "INSERT OR IGNORE INTO favorites (user_id, brand) VALUES (?, ?)").bind(userId, b))];
      await db.batch(stmts);
    },
    async listClaimed(userId) {
      const r = await db.prepare(
        "SELECT brand, claimed_on FROM claimed WHERE user_id = ? ORDER BY claimed_on, brand"
      ).bind(userId).all();
      return Object.fromEntries(r.results.map((x) => [x.brand, x.claimed_on]));
    },
    async replaceClaimed(userId, obj) {
      const stmts = [db.prepare("DELETE FROM claimed WHERE user_id = ?").bind(userId),
        ...Object.entries(obj).map(([b, d]) => db.prepare(
          "INSERT OR REPLACE INTO claimed (user_id, brand, claimed_on) VALUES (?, ?, ?)").bind(userId, b, d))];
      await db.batch(stmts);
    },
    async listOrders(userId) {
      const r = await db.prepare(
        "SELECT id, title, amount, status, created_at FROM orders WHERE user_id = ? ORDER BY id DESC"
      ).bind(userId).all();
      return r.results;
    },
  };
}
