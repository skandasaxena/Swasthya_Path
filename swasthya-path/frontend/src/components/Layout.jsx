import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth/AuthContext.jsx";
import { ChatbotPanel } from "./ChatbotPanel.jsx";
import styles from "./Layout.module.css";

export function Layout() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.logo} aria-hidden>
            🌿
          </span>
          <div>
            <strong>Swasthya Path</strong>
            <span className={styles.tag}>Veg protein · allergy · habits · care</span>
          </div>
        </div>
        <nav className={styles.nav}>
          <NavLink end to="/" className={({ isActive }) => (isActive ? styles.active : "")}>
            Dashboard
          </NavLink>
          <NavLink to="/substitutes" className={({ isActive }) => (isActive ? styles.active : "")}>
            Substitutes
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => (isActive ? styles.active : "")}>
            Profile
          </NavLink>
          <NavLink to="/medicines" className={({ isActive }) => (isActive ? styles.active : "")}>
            Medicines
          </NavLink>
          <NavLink to="/appointments" className={({ isActive }) => (isActive ? styles.active : "")}>
            Appointments
          </NavLink>
          <NavLink to="/chat" className={({ isActive }) => (isActive ? styles.active : "")}>
            Live chat
          </NavLink>
          {isAdmin && (
            <NavLink to="/admin/doctors" className={({ isActive }) => (isActive ? styles.active : "")}>
              Admin
            </NavLink>
          )}
        </nav>
        <div className={styles.user}>
          <span className={styles.userName}>{user?.name}</span>
          <button type="button" className={styles.outlineBtn} onClick={logout}>
            Logout
          </button>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <ChatbotPanel />
    </div>
  );
}
