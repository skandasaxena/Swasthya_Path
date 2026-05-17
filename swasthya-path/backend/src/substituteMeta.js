/** @param {import('better-sqlite3').Database} db */
export function backfillSubstituteMeta(db) {
  const IMG = {
    protein_nonveg: [
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&q=80",
      "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80",
      "https://images.unsplash.com/photo-1547592180-85f173990554?w=600&q=80",
      "https://images.unsplash.com/photo-1563371352-7db4b073182e?w=600&q=80",
      "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=600&q=80",
      "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?w=600&q=80",
    ],
    alcohol: [
      "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&q=80",
      "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?w=600&q=80",
      "https://images.unsplash.com/photo-1621263764928-df1444c5e622?w=600&q=80",
      "https://images.unsplash.com/photo-1534353473418-4cfa6c56fd38?w=600&q=80",
    ],
    allergy: [
      "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=600&q=80",
      "https://images.unsplash.com/photo-1498837167922-ddd25a234d0e?w=600&q=80",
      "https://images.unsplash.com/photo-1511690743698-d9d85f2fbf38?w=600&q=80",
    ],
  };

  const rows = db.prepare("SELECT id, category, protein_sub_g FROM substitutes").all();
  const upd = db.prepare(`
    UPDATE substitutes SET
      image_url = @image_url,
      amount_text = @amount_text,
      portion_child = @portion_child,
      portion_adult = @portion_adult,
      portion_senior = @portion_senior
    WHERE id = @id
  `);

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const cur = db
      .prepare("SELECT image_url FROM substitutes WHERE id = ?")
      .get(r.id);

    const pool = IMG[r.category] || IMG.protein_nonveg;
    const image_url = cur?.image_url || pool[r.id % pool.length];
    const pSub = r.protein_sub_g;

    let amount_text = "Default serving: adjust to your recipe and goals.";
    if (r.category === "protein_nonveg" && pSub != null) {
      if (pSub >= 40)
        amount_text =
          "Typical cooked portion: 50–80g dry soy (before soaking) or 120–180g paneer/tofu equivalent (adjust for appetite and activity).";
      else if (pSub >= 15)
        amount_text =
          "Typical cooked portion: 120–200g tofu/paneer or ~1 bowl cooked lentils/beans + salad.";
      else
        amount_text =
          "Medium protein: 1.5–2 bowls legumes/mushroom mix + add seeds/nuts if tolerated.";
    } else if (r.category === "alcohol") {
      amount_text =
        "1 serving (200–250ml) mocktail / juice / 0.0% drink — watch added sugar.";
    } else if (r.category === "allergy") {
      amount_text =
        "Recipe substitution: often 1:1 where possible; taste-test and adjust gradually.";
    }

    const portion_child =
      "Children (2–9): ~1/2 to 2/3 of an adult portion; introduce new foods slowly. Confirm with a pediatrician if needed.";
    let portion_adult =
      "Adults (18–59): combine 2–3 protein sources across the day; use this as a per-meal baseline and adjust for activity.";
    if (r.category === "protein_nonveg" && pSub != null && pSub >= 20) {
      portion_adult =
        "Adults: ~100–180g cooked substitute (or equivalent) depending on activity level.";
    } else if (r.category === "alcohol") {
      portion_adult =
        "Adults: 1–2 zero-proof servings for social situations; replace daily drinking rituals with NA options.";
    }
    const portion_senior =
      "Seniors (60+): choose easy-to-chew textures, go lighter on spice; if you have heart/kidney issues, align salt/fluid targets with your clinician.";

    upd.run({
      id: r.id,
      image_url,
      amount_text,
      portion_child,
      portion_adult,
      portion_senior,
    });
  }
}
