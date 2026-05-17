import { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "../auth/AuthContext.jsx";
import { API_BASE } from "../api.js";
import styles from "./ChatPage.module.css";

export function ChatPage() {
  const { token, user } = useAuth();
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("connecting…");
  const bottom = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    const socket = io(API_BASE, {
      auth: { token },
      transports: ["websocket", "polling"],
    });
    socketRef.current = socket;

    socket.on("connect", () => setStatus("connected"));
    socket.on("connect_error", () => setStatus("connection error — please try logging in again"));
    socket.on("disconnect", () => setStatus("disconnected"));

    const isSelf = (name) => name === user?.name || name === user?.email;

    socket.on("chat:history", (list) => {
      setMsgs(list.map((m) => ({ ...m, self: isSelf(m.user_name) })));
    });
    socket.on("chat:message", (m) => {
      setMsgs((prev) => [...prev, { ...m, self: isSelf(m.user_name) }]);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token, user?.name, user?.email]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  const send = () => {
    const t = text.trim();
    if (!t) return;
    const s = socketRef.current;
    if (!s?.connected) {
      setStatus("not connected yet — please try again in a moment");
      return;
    }
    s.emit("chat:message", t);
    setText("");
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Live community chat</h1>
      <p className={styles.lead}>
        Logged-in users can chat in a shared lobby. Real-time Socket.io; messages are saved on the server.
      </p>
      <p className={styles.status}>
        Status: <strong>{status}</strong>
      </p>
      <div className={styles.box}>
        <div className={styles.msgs}>
          {msgs.length === 0 && (
            <p className={styles.empty}>No messages yet — send the first one.</p>
          )}
          {msgs.map((m) => (
            <div key={m.id} className={m.self ? styles.lineSelf : styles.line}>
              <span className={styles.who}>{m.user_name}</span>
              <span className={styles.msg}>{m.message}</span>
              <span className={styles.when}>
                {m.created_at ? new Date(m.created_at).toLocaleString() : ""}
              </span>
            </div>
          ))}
          <div ref={bottom} />
        </div>
        <div className={styles.row}>
          <input
            className={styles.input}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            placeholder="Message the lobby…"
          />
          <button type="button" className={styles.btn} onClick={send}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
