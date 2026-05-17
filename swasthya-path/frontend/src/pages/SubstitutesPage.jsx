import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import styles from "./SubstitutesPage.module.css";

const CAT_LABEL = {
  protein_nonveg: "Protein / non-veg → veg",
  alcohol: "Alcohol alternatives",
  allergy: "Allergy swaps",
};

const COLORS = ["#2dd4bf", "#38bdf8", "#fbbf24", "#a78bfa", "#f472b6"];

export function SubstitutesPage() {
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState("");
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    let c = false;
    (async () => {
      try {
        const { data } = await api.get("/stats");
        if (!c) setStats(data);
      } catch {
        if (!c) setErr("Couldn’t load stats");
      }
    })();
    return () => {
      c = true;
    };
  }, []);

  useEffect(() => {
    let c = false;
    const t = setTimeout(async () => {
      try {
        const params = {};
        if (category) params.category = category;
        if (q.trim()) params.q = q.trim();
        const { data } = await api.get("/substitutes", { params });
        if (!c) setItems(data);
      } catch {
        if (!c) setErr("Couldn’t load the list");
      }
    }, 200);
    return () => {
      c = true;
      clearTimeout(t);
    };
  }, [category, q]);

  const pieData = useMemo(() => {
    if (!stats?.byCategory?.length) return [];
    return stats.byCategory.map((row) => ({
      name: CAT_LABEL[row.category] || row.category,
      value: row.count,
    }));
  }, [stats]);

  const openDetail = async (id) => {
    try {
      const { data } = await api.get(`/substitutes/${id}`);
      setDetail(data);
    } catch {
      setErr("Couldn’t open details");
    }
  };

  const maxBar = useMemo(() => {
    if (!stats?.byCategory?.length) return 1;
    return Math.max(...stats.byCategory.map((x) => x.count), 1);
  }, [stats]);

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Substitutes — list + chart</h1>
      <p className={styles.lead}>
        Click a row to open a card with a <strong>photo</strong>, a typical serving amount, and{" "}
        <strong>age-based</strong> portion guidance.
      </p>
      {err && <p className={styles.err}>{err}</p>}

      {stats && (
        <section className={styles.topGrid}>
          <div className={styles.card}>
            <span className={styles.k}>Total substitutes</span>
            <strong className={styles.v}>{stats.totalSubstitutes}</strong>
          </div>
          <div className={styles.cardWide}>
            <span className={styles.k}>Category mix (pie)</span>
            <div className={styles.pie}>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie dataKey="value" data={pieData} cx="50%" cy="50%" outerRadius={88} label>
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: "#1a222d", border: "1px solid #2d3a4d" }}
                  />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className={styles.bars}>
              {stats.byCategory.map((row) => (
                <div key={row.category} className={styles.barRow}>
                  <span className={styles.barLabel}>{CAT_LABEL[row.category] || row.category}</span>
                  <div className={styles.barTrack}>
                    <div
                      className={styles.barFill}
                      style={{ width: `${(row.count / maxBar) * 100}%` }}
                    />
                  </div>
                  <span className={styles.barCount}>{row.count}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={styles.tableSection}>
        <div className={styles.filters}>
          <label className={styles.fLab}>
            Category
            <select
              className={styles.select}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">All</option>
              <option value="protein_nonveg">{CAT_LABEL.protein_nonveg}</option>
              <option value="alcohol">{CAT_LABEL.alcohol}</option>
              <option value="allergy">{CAT_LABEL.allergy}</option>
            </select>
          </label>
          <label className={styles.fLabGrow}>
            Search
            <input
              className={styles.input}
              placeholder="chicken, beer, peanut…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Photo</th>
                <th>Category</th>
                <th>Original</th>
                <th>Substitute</th>
                <th>Protein (g/100g)</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.id} className={styles.clickRow} onClick={() => openDetail(row.id)}>
                  <td>
                    <img
                      className={styles.thumb}
                      src={row.image_url || "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=120&q=80"}
                      alt=""
                    />
                  </td>
                  <td>{CAT_LABEL[row.category] || row.category}</td>
                  <td>{row.source_item}</td>
                  <td>{row.substitute_item}</td>
                  <td>
                    {row.protein_source_g != null && row.protein_sub_g != null
                      ? `${row.protein_source_g} → ${row.protein_sub_g}`
                      : "—"}
                  </td>
                  <td className={styles.notes}>{row.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={styles.disclaimer}>
          Not medical advice. For severe allergies or substance dependence, seek professional support.
        </p>
      </section>

      {detail && (
        <div className={styles.modalBackdrop} onClick={() => setDetail(null)}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <button type="button" className={styles.close} onClick={() => setDetail(null)}>
              ×
            </button>
            <img
              className={styles.heroImg}
              src={
                detail.image_url ||
                "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800&q=80"
              }
              alt={detail.substitute_item}
            />
            <div className={styles.modalBody}>
              <h2>{detail.substitute_item}</h2>
              <p className={styles.sub}>
                <strong>Original:</strong> {detail.source_item}
              </p>
              <p className={styles.amount}>
                <strong>Typical amount / serving:</strong> {detail.amount_text || "—"}
              </p>
              <div className={styles.portions}>
                <h3>Age-based guide</h3>
                <p>
                  <strong>Children:</strong> {detail.portion_child || "—"}
                </p>
                <p>
                  <strong>Adults:</strong> {detail.portion_adult || "—"}
                </p>
                <p>
                  <strong>Seniors:</strong> {detail.portion_senior || "—"}
                </p>
              </div>
              {detail.notes && <p className={styles.notesFull}>{detail.notes}</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
