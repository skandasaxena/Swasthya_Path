import { useEffect, useState } from "react";
import { api } from "../api.js";
import styles from "./AppointmentsPage.module.css";

export function AppointmentsPage() {
  const [doctors, setDoctors] = useState([]);
  const [rows, setRows] = useState([]);
  const [doctor_id, setDoctorId] = useState("");
  const [appt_at, setApptAt] = useState("");
  const [notes, setNotes] = useState("");

  const load = async () => {
    const [d, a] = await Promise.all([api.get("/doctors"), api.get("/appointments")]);
    setDoctors(d.data);
    setRows(a.data);
    if (d.data.length && !doctor_id) setDoctorId(String(d.data[0].id));
  };

  useEffect(() => {
    load().catch(() => {});
  }, []);

  const book = async (e) => {
    e.preventDefault();
    await api.post("/appointments", {
      doctor_id: Number(doctor_id),
      appt_at,
      notes: notes || undefined,
    });
    setNotes("");
    await load();
  };

  return (
    <div className={styles.page}>
      <h1>Appointment booking</h1>
      <p className={styles.lead}>Doctors come from the server database. Pick a local date/time to book.</p>

      <form className={styles.form} onSubmit={book}>
        <label>
          Doctor
          <select value={doctor_id} onChange={(e) => setDoctorId(e.target.value)}>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {d.specialty}
              </option>
            ))}
          </select>
        </label>
        <label>
          Date / time
          <input type="datetime-local" value={appt_at} onChange={(e) => setApptAt(e.target.value)} required />
        </label>
        <label>
          Notes
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional" />
        </label>
        <button type="submit">Book</button>
      </form>

      <h2>My bookings</h2>
      <ul className={styles.list}>
        {rows.map((r) => (
          <li key={r.id}>
            <strong>{r.doctor_name}</strong>
            <span>{r.specialty}</span>
            <span className={styles.dt}>{r.appt_at}</span>
            {r.notes && <span className={styles.n}>{r.notes}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}
