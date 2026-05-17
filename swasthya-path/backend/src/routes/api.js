import { Router } from "express";
import { requireAuth, requireAdmin } from "../middleware.js";
import {
  computeBmi,
  bmiCategory,
  computeHealthScore,
  buildSuggestions,
} from "../healthEngine.js";

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

export function apiRouter(db) {
  const r = Router();

  r.get("/stats", requireAuth, (_req, res) => {
    const byCat = db
      .prepare(`SELECT category, COUNT(*) as count FROM substitutes GROUP BY category`)
      .all();
    const total = db.prepare("SELECT COUNT(*) as c FROM substitutes").get().c;
    const users = db.prepare("SELECT COUNT(*) as c FROM users").get().c;
    res.json({ totalSubstitutes: total, byCategory: byCat, registeredUsers: users });
  });

  r.get("/substitutes", requireAuth, (req, res) => {
    const { category, q, allergy } = req.query;
    let sql = "SELECT * FROM substitutes WHERE 1=1";
    const params = [];
    if (category) {
      sql += " AND category = ?";
      params.push(category);
    }
    if (q) {
      sql +=
        " AND (source_item LIKE ? OR substitute_item LIKE ? OR notes LIKE ? OR IFNULL(allergy_tag,'') LIKE ?)";
      const like = `%${q}%`;
      params.push(like, like, like, like);
    }
    if (allergy) {
      sql += " AND (category = 'allergy' AND (source_item LIKE ? OR allergy_tag LIKE ?))";
      const like = `%${allergy}%`;
      params.push(like, like);
    }
    sql += " ORDER BY category, source_item";
    res.json(db.prepare(sql).all(...params));
  });

  r.get("/substitutes/:id", requireAuth, (req, res) => {
    const row = db.prepare("SELECT * FROM substitutes WHERE id = ?").get(req.params.id);
    if (!row) return res.status(404).json({ error: "Not found" });
    res.json(row);
  });

  r.get("/me", requireAuth, (req, res) => {
    const row = db
      .prepare(
        `SELECT id, email, name, IFNULL(is_admin,0) as is_admin, age, height_cm, weight_kg, gender,
         IFNULL(smokes,0) as smokes, IFNULL(drinks_alcohol,0) as drinks_alcohol, diet_type
         FROM users WHERE id = ?`
      )
      .get(req.user.id);
    res.json(row);
  });

  r.patch("/me", requireAuth, (req, res) => {
    const allowed = [
      "name",
      "age",
      "height_cm",
      "weight_kg",
      "gender",
      "smokes",
      "drinks_alcohol",
      "diet_type",
    ];
    const body = req.body || {};
    const sets = [];
    const vals = [];
    for (const k of allowed) {
      if (body[k] === undefined) continue;
      sets.push(`${k} = ?`);
      if (k === "smokes" || k === "drinks_alcohol") vals.push(body[k] ? 1 : 0);
      else if (k === "age" || k === "height_cm" || k === "weight_kg")
        vals.push(body[k] === "" || body[k] == null ? null : Number(body[k]));
      else vals.push(body[k]);
    }
    if (!sets.length) return res.json({ ok: true });
    vals.push(req.user.id);
    db.prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).run(...vals);
    const row = db
      .prepare(
        `SELECT id, email, name, IFNULL(is_admin,0) as is_admin, age, height_cm, weight_kg, gender,
         IFNULL(smokes,0) as smokes, IFNULL(drinks_alcohol,0) as drinks_alcohol, diet_type
         FROM users WHERE id = ?`
      )
      .get(req.user.id);
    res.json(row);
  });

  r.get("/health-dashboard", requireAuth, (req, res) => {
    const u = db
      .prepare(
        `SELECT age, height_cm, weight_kg, gender, IFNULL(smokes,0) as smokes,
         IFNULL(drinks_alcohol,0) as drinks_alcohol, diet_type FROM users WHERE id = ?`
      )
      .get(req.user.id);
    const bmi = computeBmi(u?.height_cm, u?.weight_kg);
    const bmiCat = bmiCategory(bmi);
    const day = req.query.day || todayStr();
    const todayStats =
      db.prepare(`SELECT steps, water_ml, calories FROM daily_stats WHERE user_id = ? AND day = ?`).get(
        req.user.id,
        day
      ) || { steps: 0, water_ml: 0, calories: 0 };

    const healthScore = computeHealthScore({
      bmi,
      bmiCat,
      profile: u,
      todayStats,
    });
    const suggestions = buildSuggestions({
      profile: u,
      todayStats,
      bmiCat,
      healthScore,
    });

    const last7 = db
      .prepare(
        `SELECT day, steps, water_ml, calories FROM daily_stats WHERE user_id = ? ORDER BY day DESC LIMIT 7`
      )
      .all(req.user.id)
      .reverse();

    res.json({
      bmi,
      bmiCategory: bmiCat,
      healthScore,
      suggestions,
      today: { day, ...todayStats },
      history7: last7,
      profile: u,
    });
  });

  r.post("/daily-stats", requireAuth, (req, res) => {
    const day = (req.body?.day || todayStr()).slice(0, 10);
    const steps = Number(req.body?.steps ?? 0) || 0;
    const water_ml = Number(req.body?.water_ml ?? 0) || 0;
    const calories = Number(req.body?.calories ?? 0) || 0;
    db.prepare(
      `INSERT INTO daily_stats (user_id, day, steps, water_ml, calories)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(user_id, day) DO UPDATE SET
         steps = excluded.steps,
         water_ml = excluded.water_ml,
         calories = excluded.calories`
    ).run(req.user.id, day, steps, water_ml, calories);
    res.json({ ok: true, day, steps, water_ml, calories });
  });

  r.get("/medicines", requireAuth, (req, res) => {
    const rows = db
      .prepare(
        `SELECT id, name, dosage, remind_time, active FROM medicines WHERE user_id = ? ORDER BY remind_time`
      )
      .all(req.user.id);
    res.json(rows);
  });

  r.post("/medicines", requireAuth, (req, res) => {
    const { name, dosage, remind_time } = req.body || {};
    if (!name || !dosage || !remind_time) {
      return res.status(400).json({ error: "name, dosage, remind_time (HH:MM) required" });
    }
    const info = db
      .prepare(
        `INSERT INTO medicines (user_id, name, dosage, remind_time) VALUES (?, ?, ?, ?)`
      )
      .run(req.user.id, String(name).slice(0, 120), String(dosage).slice(0, 120), String(remind_time).slice(0, 8));
    res.json({ id: info.lastInsertRowid });
  });

  r.patch("/medicines/:id", requireAuth, (req, res) => {
    const id = req.params.id;
    const row = db.prepare("SELECT id FROM medicines WHERE id = ? AND user_id = ?").get(id, req.user.id);
    if (!row) return res.status(404).json({ error: "Not found" });
    const { active, name, dosage, remind_time } = req.body || {};
    const sets = [];
    const vals = [];
    if (active !== undefined) {
      sets.push("active = ?");
      vals.push(active ? 1 : 0);
    }
    if (name !== undefined) {
      sets.push("name = ?");
      vals.push(String(name).slice(0, 120));
    }
    if (dosage !== undefined) {
      sets.push("dosage = ?");
      vals.push(String(dosage).slice(0, 120));
    }
    if (remind_time !== undefined) {
      sets.push("remind_time = ?");
      vals.push(String(remind_time).slice(0, 8));
    }
    if (sets.length) {
      vals.push(id);
      db.prepare(`UPDATE medicines SET ${sets.join(", ")} WHERE id = ?`).run(...vals);
    }
    res.json({ ok: true });
  });

  r.delete("/medicines/:id", requireAuth, (req, res) => {
    const r0 = db.prepare("DELETE FROM medicines WHERE id = ? AND user_id = ?").run(req.params.id, req.user.id);
    if (!r0.changes) return res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
  });

  r.get("/doctors", requireAuth, (_req, res) => {
    res.json(db.prepare("SELECT id, name, specialty, phone FROM doctors ORDER BY name").all());
  });

  r.post("/doctors", requireAuth, requireAdmin, (req, res) => {
    const { name, specialty, phone } = req.body || {};
    if (!name || !specialty) return res.status(400).json({ error: "name and specialty required" });
    const info = db
      .prepare("INSERT INTO doctors (name, specialty, phone) VALUES (?, ?, ?)")
      .run(String(name).slice(0, 120), String(specialty).slice(0, 120), phone ? String(phone).slice(0, 40) : null);
    res.json({ id: info.lastInsertRowid });
  });

  r.delete("/doctors/:id", requireAuth, requireAdmin, (req, res) => {
    db.prepare("DELETE FROM appointments WHERE doctor_id = ?").run(req.params.id);
    const r0 = db.prepare("DELETE FROM doctors WHERE id = ?").run(req.params.id);
    if (!r0.changes) return res.status(404).json({ error: "Not found" });
    res.json({ ok: true });
  });

  r.get("/appointments", requireAuth, (req, res) => {
    const rows = db
      .prepare(
        `SELECT a.id, a.appt_at, a.status, a.notes, d.name as doctor_name, d.specialty
         FROM appointments a JOIN doctors d ON d.id = a.doctor_id
         WHERE a.user_id = ? ORDER BY a.appt_at DESC`
      )
      .all(req.user.id);
    res.json(rows);
  });

  r.post("/appointments", requireAuth, (req, res) => {
    const { doctor_id, appt_at, notes } = req.body || {};
    if (!doctor_id || !appt_at) return res.status(400).json({ error: "doctor_id and appt_at (ISO) required" });
    const doc = db.prepare("SELECT id FROM doctors WHERE id = ?").get(doctor_id);
    if (!doc) return res.status(400).json({ error: "Invalid doctor" });
    const info = db
      .prepare(
        `INSERT INTO appointments (user_id, doctor_id, appt_at, notes) VALUES (?, ?, ?, ?)`
      )
      .run(req.user.id, doctor_id, String(appt_at).slice(0, 40), notes ? String(notes).slice(0, 500) : null);
    res.json({ id: info.lastInsertRowid });
  });

  r.post("/chatbot", requireAuth, (req, res) => {
    const msg = (req.body?.message || "").toLowerCase().trim();
    if (!msg) {
      return res.json({
        reply:
          "Type something — for example: “chicken substitute”, “beer alternative”, “peanut allergy”.",
      });
    }

    const rows = db
      .prepare(
        `SELECT * FROM substitutes WHERE
         LOWER(source_item) LIKE ? OR LOWER(substitute_item) LIKE ? OR LOWER(notes) LIKE ?
         OR LOWER(IFNULL(allergy_tag,'')) LIKE ? LIMIT 8`
      )
      .all(`%${msg}%`, `%${msg}%`, `%${msg}%`, `%${msg}%`);

    if (rows.length) {
      const lines = rows.map(
        (x) =>
          `• ${x.source_item} → ${x.substitute_item}${x.notes ? ` (${x.notes})` : ""}`
      );
      return res.json({
        reply: `Here’s what I found in the database:\n${lines.join(
          "\n"
        )}\n\nFor photos and portion guidance, open a card on the Substitutes page.`,
      });
    }

    if (/daru|sharab|alcohol|wine|beer|whisky|vodka|rum/.test(msg)) {
      return res.json({
        reply:
          "Alcohol alternatives: 0.0% drinks, sparkling juice/soda, coconut water, herbal drinks — see Substitutes → Alcohol. If you feel dependent, consider medical support.",
      });
    }
    if (/protein|non.?veg|meat|chicken|fish|egg|veg/.test(msg)) {
      return res.json({
        reply:
          "Vegetarian protein options: tofu, paneer (if dairy is ok), soy chunks, lentils/beans — see the Substitutes page for charts + list.",
      });
    }
    if (/allergy|allergi|peanut|gluten|dairy|soy|nuts/.test(msg)) {
      return res.json({
        reply:
          "Allergy swaps are in the list — use search (e.g. “peanut”, “gluten”). For severe allergies, follow medical advice and read labels carefully.",
      });
    }

    return res.json({
      reply:
        "I’m the Swasthya Path assistant. Try: “chicken”, “beer alternative”, “peanut allergy”.",
    });
  });

  return r;
}
