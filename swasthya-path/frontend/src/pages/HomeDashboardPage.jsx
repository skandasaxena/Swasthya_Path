import { useEffect, useState } from "react";
import { api } from "../api.js";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import styles from "./HomeDashboardPage.module.css";

const BMI_ZONES = [
  { key: "Underweight", label: "Underweight", range: "< 18.5", max: 18.5 },
  { key: "Normal", label: "Normal", range: "18.5 – 24.9", max: 25 },
  { key: "Overweight", label: "Overweight", range: "25 – 29.9", max: 30 },
  { key: "Obese", label: "Obese", range: "≥ 30", max: 40 },
];

export function HomeDashboardPage() {
  const [data, setData] = useState(null);
  const [err, setErr] = useState("");
  const [form, setForm] = useState({ steps: "", water_ml: "", calories: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data: d } = await api.get("/health-dashboard");
      setData(d);
      setForm({
        steps: String(d.today?.steps ?? ""),
        water_ml: String(d.today?.water_ml ?? ""),
        calories: String(d.today?.calories ?? ""),
      });
    } catch {
      setErr("Couldn’t load your health dashboard — please check your profile and daily stats.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveToday = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/daily-stats", {
        steps: Number(form.steps) || 0,
        water_ml: Number(form.water_ml) || 0,
        calories: Number(form.calories) || 0,
      });
      await load();
    } catch {
      setErr("Save fail");
    } finally {
      setSaving(false);
    }
  };

  const chartData =
    data?.history7?.map((r) => ({
      day: r.day?.slice(5) || r.day,
      steps: r.steps,
      water: Math.round((r.water_ml || 0) / 250),
      calories: r.calories,
    })) || [];

  const bmiZoneData = BMI_ZONES.map((z) => ({
    name: z.label,
    marker: data?.bmiCategory === z.key ? (data?.bmi || 1) : 0,
    band: z.max,
  }));

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Your health dashboard</h1>
      <p className={styles.lead}>
        BMI, health score, today’s steps/water/calories, and smart suggestions — based on your profile and habits.
      </p>
      {err && <p className={styles.err}>{err}</p>}

      {data && (
        <>
          <section className={styles.cards}>
            <div className={styles.card}>
              <span className={styles.k}>Health score</span>
              <strong className={styles.big}>{data.healthScore}</strong>
              <span className={styles.sub}>/ 100 (indicator only, not a diagnosis)</span>
            </div>
            <div className={styles.card}>
              <span className={styles.k}>BMI</span>
              <strong className={styles.big}>{data.bmi ?? "—"}</strong>
              <span className={styles.sub}>
                {data.bmiCategory || "Add height/weight in your profile to calculate BMI"}
              </span>
            </div>
            <div className={styles.cardWide}>
              <span className={styles.k}>BMI zones (your category is highlighted)</span>
              <div className={styles.zones}>
                {BMI_ZONES.map((z) => (
                  <div
                    key={z.key}
                    className={
                      data.bmiCategory === z.key ? `${styles.zone} ${styles.zoneOn}` : styles.zone
                    }
                  >
                    <strong>{z.label}</strong>
                    <span>{z.range}</span>
                  </div>
                ))}
              </div>
              <div className={styles.chartBox}>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={bmiZoneData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2d3a4d" />
                    <XAxis dataKey="name" tick={{ fill: "#8b9aab", fontSize: 11 }} />
                    <YAxis tick={{ fill: "#8b9aab", fontSize: 11 }} />
                    <Tooltip
                      contentStyle={{ background: "#1a222d", border: "1px solid #2d3a4d" }}
                      labelStyle={{ color: "#e8eef4" }}
                    />
                    <Bar dataKey="marker" name="You (marker)" fill="#2dd4bf" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className={styles.grid2}>
            <form className={styles.formCard} onSubmit={saveToday}>
              <h2>Today’s stats</h2>
              <label>
                Steps
                <input
                  type="number"
                  min="0"
                  value={form.steps}
                  onChange={(e) => setForm((f) => ({ ...f, steps: e.target.value }))}
                />
              </label>
              <label>
                Water (ml)
                <input
                  type="number"
                  min="0"
                  value={form.water_ml}
                  onChange={(e) => setForm((f) => ({ ...f, water_ml: e.target.value }))}
                />
              </label>
              <label>
                Calories (approx)
                <input
                  type="number"
                  min="0"
                  value={form.calories}
                  onChange={(e) => setForm((f) => ({ ...f, calories: e.target.value }))}
                />
              </label>
              <button type="submit" disabled={saving}>
                {saving ? "…" : "Save"}
              </button>
            </form>

            <div className={styles.suggestCard}>
              <h2>Smart suggestions</h2>
              <ul className={styles.slist}>
                {data.suggestions?.map((s, i) => (
                  <li key={i}>
                    <strong>{s.title}</strong>
                    <p>{s.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className={styles.chartSection}>
            <h2>7-day trend (steps, water as 250ml glasses, calories)</h2>
            <div className={styles.chartBox}>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={chartData} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d3a4d" />
                  <XAxis dataKey="day" tick={{ fill: "#8b9aab", fontSize: 11 }} />
                  <YAxis tick={{ fill: "#8b9aab", fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{ background: "#1a222d", border: "1px solid #2d3a4d" }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="steps" stroke="#2dd4bf" dot />
                  <Line type="monotone" dataKey="water" stroke="#38bdf8" dot name="water (glasses)" />
                  <Line type="monotone" dataKey="calories" stroke="#fbbf24" dot />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
