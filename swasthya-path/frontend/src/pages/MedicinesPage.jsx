import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import styles from "./MedicinesPage.module.css";

function hhmmNow() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

export function MedicinesPage() {
  const [list, setList] = useState([]);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [remind_time, setRemindTime] = useState("09:00");
  const [note, setNote] = useState("");

  const load = async () => {
    const { data } = await api.get("/medicines");
    setList(data);
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const activeList = useMemo(() => list.filter((m) => m.active), [list]);

  useEffect(() => {
    if (!activeList.length) return;
    const tick = () => {
      const t = hhmmNow();
      const due = activeList.filter((m) => m.remind_time === t);
      if (!due.length) return;
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        due.forEach((m) => {
          new Notification(`Swasthya Path: ${m.name}`, { body: `${m.dosage} — time to take it.` });
        });
      }
    };
    const id = setInterval(tick, 30000);
    tick();
    return () => clearInterval(id);
  }, [activeList]);

  const enableNotify = async () => {
    if (typeof Notification === "undefined") {
      setNote("Your browser does not support notifications.");
      return;
    }
    const p = await Notification.requestPermission();
    setNote(p === "granted" ? "Notifications on." : "Permission denied / dismissed.");
  };

  const add = async (e) => {
    e.preventDefault();
    await api.post("/medicines", { name, dosage, remind_time });
    setName("");
    setDosage("");
    await load();
  };

  const toggle = async (id, active) => {
    await api.patch(`/medicines/${id}`, { active: !active });
    await load();
  };

  const del = async (id) => {
    await api.delete(`/medicines/${id}`);
    await load();
  };

  return (
    <div className={styles.page}>
      <h1>Medicine reminder</h1>
      <p className={styles.lead}>
        Add a time and dosage. Allow browser notifications — the app checks every ~30s and shows a basic reminder.
      </p>
      <button type="button" className={styles.notifyBtn} onClick={enableNotify}>
        Enable notifications
      </button>
      {note && <p className={styles.note}>{note}</p>}

      <form className={styles.form} onSubmit={add}>
        <input placeholder="Medicine name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input placeholder="Dosage (e.g. 1 tablet)" value={dosage} onChange={(e) => setDosage(e.target.value)} required />
        <input type="time" value={remind_time} onChange={(e) => setRemindTime(e.target.value)} required />
        <button type="submit">Add</button>
      </form>

      <ul className={styles.list}>
        {list.map((m) => (
          <li key={m.id}>
            <div>
              <strong>{m.name}</strong>
              <span>{m.dosage}</span>
              <span className={styles.time}>{m.remind_time}</span>
            </div>
            <div className={styles.actions}>
              <button type="button" onClick={() => toggle(m.id, m.active)}>
                {m.active ? "Pause" : "Resume"}
              </button>
              <button type="button" className={styles.danger} onClick={() => del(m.id)}>
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
