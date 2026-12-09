// D1 存储实现。绑定名 DB，建表见仓库根目录 schema.sql。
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
        "SELECT u.id, u.email FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?"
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
    async listLedger(userId, limit) {
      const r = await db.prepare(
        "SELECT amount, reason, day, created_at FROM coin_ledger WHERE user_id = ? ORDER BY id DESC LIMIT ?"
      ).bind(userId, limit).all();
      return r.results;
    },
    async listOrders(userId) {
      const r = await db.prepare(
        "SELECT id, title, amount, status, created_at FROM orders WHERE user_id = ? ORDER BY id DESC"
      ).bind(userId).all();
      return r.results;
    },
  };
}
