export function computeBmi(heightCm, weightKg) {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) return null;
  const h = heightCm / 100;
  const bmi = weightKg / (h * h);
  return Math.round(bmi * 10) / 10;
}

export function bmiCategory(bmi) {
  if (bmi == null) return null;
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

export function computeHealthScore({ bmi, bmiCat, profile, todayStats }) {
  let score = 72;
  if (bmiCat === "Normal") score += 10;
  if (bmiCat === "Underweight") score += 2;
  if (bmiCat === "Overweight") score -= 5;
  if (bmiCat === "Obese") score -= 12;

  if (profile?.smokes) score -= 15;
  if (profile?.drinks_alcohol) score -= 8;
  if (profile?.diet_type === "non_veg") score -= 3;

  const steps = todayStats?.steps ?? 0;
  const water = todayStats?.water_ml ?? 0;
  if (steps >= 8000) score += 8;
  else if (steps >= 5000) score += 4;
  else if (steps < 2500) score -= 6;

  if (water >= 2500) score += 6;
  else if (water >= 1800) score += 3;
  else if (water < 1200) score -= 5;

  score = Math.max(0, Math.min(100, Math.round(score)));
  return score;
}

export function buildSuggestions({ profile, todayStats, bmiCat, healthScore }) {
  const list = [];
  if (profile?.drinks_alcohol) {
    list.push({
      type: "alcohol",
      title: "Cutting down alcohol",
      detail:
        "Try lemon water, coconut water, herbal teas, shrubs, or 0.0% beverages — see Substitutes → Alcohol.",
    });
  }
  if (profile?.smokes) {
    list.push({
      type: "smoking",
      title: "Smoking / cravings",
      detail:
        "Try 4-7-8 breathing, a short walk, and the “5-minute delay” rule; consider a cessation plan with a clinician.",
    });
  }
  if (profile?.diet_type === "non_veg") {
    list.push({
      type: "diet",
      title: "Vegetarian protein boost",
      detail:
        "Paneer/tofu/soy chunks, lentils/beans, roasted chana — use the substitutes list to match your usual meals.",
    });
  }
  const water = todayStats?.water_ml ?? 0;
  if (water < 1800) {
    list.push({
      type: "hydration",
      title: "Hydration",
      detail: "Set an hourly water reminder; try lemon-mint water if plain water is hard.",
    });
  }
  const steps = todayStats?.steps ?? 0;
  if (steps < 5000) {
    list.push({
      type: "activity",
      title: "Activity",
      detail: "Aim for a 20–30 minute brisk walk; add stairs when it’s safe.",
    });
  }
  if (bmiCat === "Overweight" || bmiCat === "Obese") {
    list.push({
      type: "bmi",
      title: "Weight management",
      detail: "Portion control + protein + fiber; set a personalized goal with a clinician.",
    });
  }
  if (healthScore < 55) {
    list.push({
      type: "general",
      title: "Overall",
      detail:
        "Update your profile, track daily water/steps, and book a doctor appointment if you need support.",
    });
  }
  if (!list.length) {
    list.push({
      type: "great",
      title: "You’re on track",
      detail: "Keep today’s habits going — add a little stretching and stay hydrated.",
    });
  }
  return list;
}
