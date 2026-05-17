import { useEffect, useState } from "react";
import { api } from "../api.js";
import styles from "./AdminDoctorsPage.module.css";

export function AdminDoctorsPage() {
  const [list, setList] = useState([]);
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [phone, setPhone] = useState("");
  const [err, setErr] = useState("");

  const load = async () => {
    const { data } = await api.get("/doctors");
    setList(data);
  };

  useEffect(() => {
    load().catch(() => setErr("Failed to load"));
  }, []);

  const add = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      await api.post("/doctors", { name, specialty, phone: phone || undefined });
      setName("");
      setSpecialty("");
      setPhone("");
      await load();
    } catch (e2) {
      setErr(e2.response?.data?.error || "Only admins can add doctors");
    }
  };

  const del = async (id) => {
    try {
      await api.delete(`/doctors/${id}`);
      await load();
    } catch (e2) {
      setErr(e2.response?.data?.error || "Delete failed");
    }
  };

  return (
    <div className={styles.page}>
      <h1>Admin — doctors</h1>
      <p className={styles.lead}>The first registered user becomes admin. Manage doctors here.</p>
      {err && <p className={styles.err}>{err}</p>}
      <form className={styles.form} onSubmit={add}>
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <input placeholder="Specialty" value={specialty} onChange={(e) => setSpecialty(e.target.value)} required />
        <input placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <button type="submit">Add doctor</button>
      </form>
      <ul className={styles.list}>
        {list.map((d) => (
          <li key={d.id}>
            <div>
              <strong>{d.name}</strong>
              <span>{d.specialty}</span>
              <span>{d.phone || "—"}</span>
            </div>
            <button type="button" onClick={() => del(d.id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
