import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import styles from "./LoginPage.module.css";

const HERO_IMG =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900&q=80";

export function LoginPage() {
  const { isAuthenticated, login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (mode === "login") await login(email, password);
      else await register({ email, password, name });
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.visual}>
        <img className={styles.heroImg} src={HERO_IMG} alt="" />
        <div className={styles.visualText}>
          <h2>Swasthya Path</h2>
          <p>Your guide to vegetarian protein alternatives — aur healthy habits.</p>
        </div>
      </div>
      <div className={styles.card}>
        <div className={styles.hero}>
          <span className={styles.mark} aria-hidden>
            🌿
          </span>
          <h1>Welcome</h1>
          <p>Log in to use the dashboard, substitutes (photos + portions), profile, and reminders.</p>
        </div>
        <form onSubmit={submit} className={styles.form}>
          <div className={styles.tabs}>
            <button
              type="button"
              className={mode === "login" ? styles.tabOn : styles.tab}
              onClick={() => setMode("login")}
            >
              Login
            </button>
            <button
              type="button"
              className={mode === "register" ? styles.tabOn : styles.tab}
              onClick={() => setMode("register")}
            >
              New account
            </button>
          </div>
          {mode === "register" && (
            <label className={styles.label}>
              Naam
              <input
                className={styles.input}
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
              />
            </label>
          )}
          <label className={styles.label}>
            Email
            <input
              className={styles.input}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </label>
          <label className={styles.label}>
            Password
            <input
              className={styles.input}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
            />
          </label>
          {error && <p className={styles.err}>{error}</p>}
          <button type="submit" className={styles.submit} disabled={busy}>
            {busy ? "…" : mode === "login" ? "Continue" : "Register"}
          </button>
        </form>
      </div>
    </div>
  );
}
