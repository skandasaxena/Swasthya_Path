/** @param {import('better-sqlite3').Database} db */
function hasColumn(db, table, name) {
  return db.prepare(`PRAGMA table_info(${table})`).all().some((c) => c.name === name);
}

/** @param {import('better-sqlite3').Database} db */
export function runMigrations(db) {
  const addCol = (table, col, defSql) => {
    if (!hasColumn(db, table, col)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${defSql}`);
  };

  addCol("users", "is_admin", "is_admin INTEGER NOT NULL DEFAULT 0");
  addCol("users", "age", "age INTEGER");
  addCol("users", "height_cm", "height_cm REAL");
  addCol("users", "weight_kg", "weight_kg REAL");
  addCol("users", "gender", "gender TEXT");
  addCol("users", "smokes", "smokes INTEGER NOT NULL DEFAULT 0");
  addCol("users", "drinks_alcohol", "drinks_alcohol INTEGER NOT NULL DEFAULT 0");
  addCol("users", "diet_type", "diet_type TEXT");

  addCol("substitutes", "image_url", "image_url TEXT");
  addCol("substitutes", "amount_text", "amount_text TEXT");
  addCol("substitutes", "portion_child", "portion_child TEXT");
  addCol("substitutes", "portion_adult", "portion_adult TEXT");
  addCol("substitutes", "portion_senior", "portion_senior TEXT");

  db.exec(`
    CREATE TABLE IF NOT EXISTS daily_stats (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      day TEXT NOT NULL,
      steps INTEGER NOT NULL DEFAULT 0,
      water_ml INTEGER NOT NULL DEFAULT 0,
      calories INTEGER NOT NULL DEFAULT 0,
      UNIQUE(user_id, day),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS medicines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      dosage TEXT NOT NULL,
      remind_time TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      specialty TEXT NOT NULL,
      phone TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      doctor_id INTEGER NOT NULL,
      appt_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'booked',
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (doctor_id) REFERENCES doctors(id)
    );
  `);

  const docCount = db.prepare("SELECT COUNT(*) as c FROM doctors").get().c;
  if (docCount === 0) {
    const ins = db.prepare(
      "INSERT INTO doctors (name, specialty, phone) VALUES (?, ?, ?)"
    );
    const seed = [
      ["Dr. Ananya Sharma", "General Physician", "+91-9000010001"],
      ["Dr. Rohan Mehta", "Nutrition / Diet", "+91-9000010002"],
      ["Dr. Priya Nair", "Pulmonology (smoking cessation support)", "+91-9000010003"],
      ["Dr. Vikram Singh", "Gastroenterology", "+91-9000010004"],
      ["Dr. Meera Joshi", "Cardiology", "+91-9000010005"],
    ];
    for (const row of seed) ins.run(...row);
  }
}
