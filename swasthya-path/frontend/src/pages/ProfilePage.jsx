import { useEffect, useState } from "react";
import { api } from "../api.js";
import styles from "./ProfilePage.module.css";

export function ProfilePage() {
  const [p, setP] = useState(null);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({});

  const load = async () => {
    const { data } = await api.get("/me");
    setP(data);
    setForm({
      name: data.name || "",
      age: data.age ?? "",
      height_cm: data.height_cm ?? "",
      weight_kg: data.weight_kg ?? "",
      gender: data.gender || "",
      smokes: !!data.smokes,
      drinks_alcohol: !!data.drinks_alcohol,
      diet_type: data.diet_type || "veg",
    });
  };

  useEffect(() => {
    load().catch(() => setMsg("Failed to load profile"));
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.patch("/me", {
        name: form.name,
        age: form.age === "" ? null : Number(form.age),
        height_cm: form.height_cm === "" ? null : Number(form.height_cm),
        weight_kg: form.weight_kg === "" ? null : Number(form.weight_kg),
        gender: form.gender || null,
        smokes: form.smokes,
        drinks_alcohol: form.drinks_alcohol,
        diet_type: form.diet_type,
      });
      setMsg("Saved.");
      await load();
    } catch {
      setMsg("Save failed");
    }
  };

  if (!p) return <p className={styles.muted}>Loading…</p>;

  return (
    <div className={styles.page}>
      <h1>User profile</h1>
      <p className={styles.lead}>
        Age, height, weight, gender, smoking, alcohol use, and diet type — your health score and suggestions use this.
      </p>
      {msg && <p className={styles.msg}>{msg}</p>}
      <form className={styles.form} onSubmit={save}>
        <label>
          Name
          <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
        </label>
        <label>
          Email (read-only)
          <input value={p.email} disabled />
        </label>
        <div className={styles.row}>
          <label>
            Age
            <input
              type="number"
              min="1"
              max="120"
              value={form.age}
              onChange={(e) => setForm((f) => ({ ...f, age: e.target.value }))}
            />
          </label>
          <label>
            Height (cm)
            <input
              type="number"
              min="50"
              value={form.height_cm}
              onChange={(e) => setForm((f) => ({ ...f, height_cm: e.target.value }))}
            />
          </label>
          <label>
            Weight (kg)
            <input
              type="number"
              min="20"
              step="0.1"
              value={form.weight_kg}
              onChange={(e) => setForm((f) => ({ ...f, weight_kg: e.target.value }))}
            />
          </label>
        </div>
        <label>
          Gender
          <select value={form.gender} onChange={(e) => setForm((f) => ({ ...f, gender: e.target.value }))}>
            <option value="">—</option>
            <option value="female">Female</option>
            <option value="male">Male</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={form.smokes}
            onChange={(e) => setForm((f) => ({ ...f, smokes: e.target.checked }))}
          />
          Smoking
        </label>
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={form.drinks_alcohol}
            onChange={(e) => setForm((f) => ({ ...f, drinks_alcohol: e.target.checked }))}
          />
          Alcohol use
        </label>
        <label>
          Diet type
          <select value={form.diet_type} onChange={(e) => setForm((f) => ({ ...f, diet_type: e.target.value }))}>
            <option value="veg">Vegetarian</option>
            <option value="non_veg">Non-vegetarian</option>
            <option value="vegan">Vegan</option>
            <option value="eggetarian">Eggetarian</option>
          </select>
        </label>
        <button type="submit">Profile save</button>
      </form>
    </div>
  );
}
