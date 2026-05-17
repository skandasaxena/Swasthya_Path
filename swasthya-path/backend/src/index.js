import express from "express";
import cors from "cors";
import http from "http";
import { Server } from "socket.io";
import { initDb } from "./db.js";
import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import path from "path";
import { authRouter } from "./routes/auth.js";
import { apiRouter } from "./routes/api.js";
import { verifyToken } from "./auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, "..", "data", "swasthya.db");

initDb();

const db = new Database(dbPath);
db.pragma("journal_mode = WAL");

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.use("/api/auth", authRouter(db));
app.use("/api", apiRouter(db));

app.get("/api/health", (_req, res) => res.json({ ok: true, name: "Swasthya Path API" }));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: true, credentials: true },
});

io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error("auth required"));
  const user = verifyToken(token);
  if (!user) return next(new Error("invalid token"));
  socket.user = user;
  next();
});

io.on("connection", (socket) => {
  const room = "lobby";
  socket.join(room);

  const recent = db
    .prepare(
      `SELECT id, user_name, message, created_at FROM chat_messages WHERE room = ? ORDER BY id DESC LIMIT 40`
    )
    .all(room)
    .reverse();
  socket.emit("chat:history", recent);

  socket.on("chat:message", (text) => {
    const message = String(text || "").trim().slice(0, 2000);
    if (!message) return;
    const userName = socket.user.name || socket.user.email;
    const info = db
      .prepare(
        `INSERT INTO chat_messages (user_id, user_name, room, message) VALUES (?, ?, ?, ?)`
      )
      .run(socket.user.id, userName, room, message);
    const payload = {
      id: info.lastInsertRowid,
      user_name: userName,
      message,
      created_at: new Date().toISOString(),
    };
    io.to(room).emit("chat:message", payload);
  });
});

const PORT = Number(process.env.PORT) || 4000;
server.listen(PORT, () => {
  console.log(`Swasthya Path API + Chat on http://localhost:${PORT}`);
});
