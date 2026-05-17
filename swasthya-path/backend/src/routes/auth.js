import { Router } from "express";
import { hashPassword, verifyPassword, signToken } from "../auth.js";

export function authRouter(db) {
  const r = Router();

  r.post("/register", (req, res) => {
    const { email, password, name } = req.body || {};
    if (!email || !password || !name) {
      return res.status(400).json({ error: "Email, password, and name required" });
    }
    try {
      const hash = hashPassword(password);
      const em = email.toLowerCase().trim();
      const existing = db.prepare("SELECT COUNT(*) as c FROM users").get().c;
      const is_admin = existing === 0 ? 1 : 0;
      const stmt = db.prepare(
        "INSERT INTO users (email, password_hash, name, is_admin) VALUES (?, ?, ?, ?)"
      );
      const info = stmt.run(em, hash, name.trim(), is_admin);
      const token = signToken({
        id: info.lastInsertRowid,
        email: em,
        name: name.trim(),
        is_admin: Boolean(is_admin),
      });
      return res.json({
        token,
        user: { id: info.lastInsertRowid, email: em, name: name.trim(), is_admin: Boolean(is_admin) },
      });
    } catch (e) {
      if (String(e.message).includes("UNIQUE")) {
        return res.status(409).json({ error: "Email already registered" });
      }
      return res.status(500).json({ error: "Registration failed" });
    }
  });

  r.post("/login", (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }
    const row = db
      .prepare(
        "SELECT id, email, name, password_hash, IFNULL(is_admin,0) as is_admin FROM users WHERE email = ?"
      )
      .get(email.toLowerCase().trim());
    if (!row || !verifyPassword(password, row.password_hash)) {
      return res.status(401).json({ error: "Invalid email or password" });
    }
    const is_admin = Boolean(row.is_admin);
    const token = signToken({
      id: row.id,
      email: row.email,
      name: row.name,
      is_admin,
    });
    return res.json({
      token,
      user: { id: row.id, email: row.email, name: row.name, is_admin },
    });
  });

  return r;
}
