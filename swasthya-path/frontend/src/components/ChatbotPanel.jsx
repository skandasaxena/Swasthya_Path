import { useState } from "react";
import { api } from "../api.js";
import styles from "./ChatbotPanel.module.css";

export function ChatbotPanel() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hi! I’m the Swasthya Path assistant. Ask about chicken substitutes, alcohol alternatives, or allergies.",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const send = async () => {
    const t = input.trim();
    if (!t || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: t }]);
    setLoading(true);
    try {
      const { data } = await api.post("/chatbot", { message: t });
      setMessages((m) => [...m, { role: "bot", text: data.reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "bot", text: "I couldn’t reach the server. Please check that you’re logged in." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={styles.fab}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        {open ? "✕" : "💬"}
      </button>
      {open && (
        <div className={styles.panel}>
          <div className={styles.head}>
            <strong>Swasthya assistant</strong>
            <span className={styles.hint}>Database + tips (not medical advice)</span>
          </div>
          <div className={styles.msgs}>
            {messages.map((msg, i) => (
              <div
                key={i}
                className={msg.role === "user" ? styles.userMsg : styles.botMsg}
              >
                {msg.text}
              </div>
            ))}
            {loading && <div className={styles.botMsg}>…</div>}
          </div>
          <div className={styles.row}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Type here…"
              className={styles.input}
            />
            <button type="button" className={styles.send} onClick={send} disabled={loading}>
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
