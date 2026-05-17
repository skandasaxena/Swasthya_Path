/** @param {import('better-sqlite3').Database} db */
export function seedSubstitutes(db) {
  const rows = [];

  const addProtein = (source, sub, nSrc, nSub, note = "") => {
    rows.push({
      category: "protein_nonveg",
      source_item: source,
      substitute_item: sub,
      notes: note || "Veg option with comparable protein per serving when portion-matched.",
      protein_source_g: nSrc,
      protein_sub_g: nSub,
      allergy_tag: null,
    });
  };

  const addAlcohol = (source, sub, note) => {
    rows.push({
      category: "alcohol",
      source_item: source,
      substitute_item: sub,
      notes: note,
      protein_source_g: null,
      protein_sub_g: null,
      allergy_tag: null,
    });
  };

  const addAllergy = (allergen, sub, note) => {
    rows.push({
      category: "allergy",
      source_item: allergen,
      substitute_item: sub,
      notes: note,
      protein_source_g: null,
      protein_sub_g: null,
      allergy_tag: allergen,
    });
  };

  // ~55 non-veg / high-protein animal swaps (approx g protein per 100g edible portion)
  addProtein("Chicken breast", "Paneer (grilled)", 31, 18, "Paneer: double portion or add dal for parity.");
  addProtein("Chicken breast", "Firm tofu (pressed)", 31, 17, "Marinate like chicken; bake or stir-fry.");
  addProtein("Chicken breast", "Tempeh", 31, 19, "Fermented soy; nutty, firm texture.");
  addProtein("Chicken breast", "Seitan (wheat gluten)", 31, 25, "Very high protein; not for gluten allergy.");
  addProtein("Chicken breast", "Soya chunks (rehydrated)", 31, 52, "Rehydrate; curry or dry roast.");
  addProtein("Chicken thigh", "Mushroom + chickpea mix", 26, 8, "Blend roasted mushrooms with chickpeas for umami + protein.");
  addProtein("Turkey", "Lentil-walnut loaf", 29, 12, "Combine lentils, walnuts, oats; slice like cutlet.");
  addProtein("Duck", "Jackfruit + black bean", 19, 8, "Young jackfruit for texture; beans for protein.");
  addProtein("Quail / small bird", "Button mushroom kebab + chana", 25, 10, "Skewer mushrooms with spiced chickpea binder.");
  addProtein("Egg (whole)", "Chickpea flour omelette (besan)", 13, 10, "Besan + turmeric + black salt for eggy flavour.");
  addProtein("Egg white", "Aquafaba (whipped) + extra tofu", 11, 8, "Aquafaba for foam; tofu for protein body.");
  addProtein("Fish (generic white)", "Heart of palm + white beans", 20, 9, "Flake heart of palm; white beans for protein.");
  addProtein("Salmon", "Baked tofu + flax sprinkle", 25, 17, "Omega-3 from ground flax or chia on side.");
  addProtein("Tuna", "Mashed chickpea 'tuna'", 25, 9, "Chickpea + nori + capers + vegan mayo.");
  addProtein("Prawns", "King oyster mushroom strips", 24, 3, "Low protein alone—pair with edamame or tofu.");
  addProtein("Crab", "Hearts of palm + artichoke", 18, 3, "Texture swap; add lentil patty for protein.");
  addProtein("Lamb curry cut", "Soya chaap / raw jackfruit curry", 25, 52, "Soya chaap is protein-dense in gravies.");
  addProtein("Mutton / goat", "Rajma galouti or soya keema", 27, 9, "Kidney beans mince or textured soy.");
  addProtein("Beef steak", "Portobello + black bean steak", 26, 6, "Marinate mushroom; serve with bean mash.");
  addProtein("Beef mince", "TVP (textured vegetable protein)", 26, 50, "Rehydrate with broth; season as keema.");
  addProtein("Pork chop", "Seitan cutlet", 27, 25, "Breaded seitan schnitzel style.");
  addProtein("Bacon", "Smoked coconut flakes / rice paper bacon", 37, 6, "Use coconut bacon on salad; add nuts for protein.");
  addProtein("Sausage", "Plant-based sausage (pea/soy)", 14, 18, "Check label for protein %.");
  addProtein("Chicken tikka", "Tofu tikka / paneer tikka", 31, 17, "Same marinade; high-heat grill.");
  addProtein("Butter chicken", "Paneer makhani / tofu makhani", 31, 18, "Cashew-tomato gravy; tofu absorbs flavour.");
  addProtein("Fish fry", "Banana blossom fry + chutney", 20, 4, "Pair with chana sundal for protein.");
  addProtein("Keema pav", "Soya granules keema", 27, 52, "Classic street-style swap.");
  addProtein("Omelette", "Just Egg / besan chilla", 13, 10, "Chilla with veggies.");
  addProtein("Scrambled eggs", "Crumbled tofu scramble", 13, 8, "Turmeric, kala namak, nutritional yeast.");
  addProtein("Boiled eggs in salad", "Edamame + hemp seeds", 13, 11, "Sprinkle hemp for complete amino profile.");
  addProtein("Protein bar (whey)", "Roasted chana + peanut bar (homemade)", 20, 15, "Control sugar; jaggery bind.");
  addProtein("Whey shake", "Pea + rice protein blend shake", 80, 75, "Plant blends mimic amino completeness.");
  addProtein("Greek yogurt (dairy)", "High-protein soy yogurt", 10, 7, "Fortified options available.");
  addProtein("Cottage cheese", "Crumbled tofu + lemon", 11, 8, "Salt, lemon, herbs for similar salad use.");
  addProtein("Anchovies on pizza", "Capers + olives + nutritional yeast", 29, 14, "Yeast adds cheesy umami.");
  addProtein("Bone broth", "Miso + vegetable slow broth", 6, 2, "Protein low—add tofu cubes to bowl.");
  addProtein("Chicken soup", "Lentil + barley soup", 25, 5, "Red lentils thicken like shredded chicken.");
  addProtein("Buffalo wings", "Cauliflower wings + side dal", 30, 2, "Cauliflower for crunch; dal for protein.");
  addProtein("Chicken biryani", "Soya chunk biryani", 31, 52, "Layer rehydrated chunks with rice.");
  addProtein("Egg fried rice", "Tofu + peas fried rice", 13, 8, "Firm tofu cubes, high heat.");
  addProtein("Shrimp noodles", "Tofu + rice noodles", 24, 8, "Thai-style with peanut sauce.");
  addProtein("Clam chowder", "Creamy potato-corn chowder + white beans", 15, 4, "White beans bump protein.");
  addProtein("Lobster roll", "Hearts of palm + celery + vegan mayo", 20, 2, "Serve with edamame salad.");
  addProtein("Venison", "Lentil-mushroom bourguignon", 30, 5, "Rich red wine sauce on lentils.");
  addProtein("Rabbit / game", "Seitan stew chunks", 33, 25, "Dark beer-style seitan stew.");
  addProtein("Herring / oily fish", "Tofu + algae oil drizzle", 23, 17, "Algae oil for EPA/DHA alternative.");
  addProtein("Sardines", "Chia + flax sprinkle on tofu toast", 25, 17, "Combine for fats + protein.");
  addProtein("Octopus salad", "Grilled king oyster + lemon", 30, 3, "Add chickpeas to salad.");
  addProtein("Chicken momo", "Mushroom-tofu momo", 31, 9, "Minced mushroom + crumbled tofu filling.");
  addProtein("Fish patty burger", "Rajma-beet patty", 20, 8, "Beet for colour; spices for depth.");
  addProtein("Meatball sub", "Lentil-walnut meatballs", 26, 13, "Bake then simmer in marinara.");
  addProtein("Pepperoni pizza", "Marinated soy curls", 26, 52, "Spicy oil + paprika.");
  addProtein("Chicken Caesar", "Chickpea Caesar + capers", 31, 9, "Crispy roasted chickpeas.");
  addProtein("Surf & turf", "Grilled tofu + mushroom", 25, 12, "Two textures on one plate.");
  addProtein("Charcuterie meat", "Marinated roasted vegetables + nuts", 25, 15, "Almonds, walnuts on board.");
  addProtein("Foie gras (ethical swap)", "Mushroom pâté + truffle oil", 11, 5, "Luxury texture; add lentil pâté layer.");
  addProtein("Chicken stock cube cooking", "Mushroom powder + nutritional yeast", 15, 40, "Yeast for depth in gravies.");
  addProtein("Pork belly", "Seitan 'bacon' layered + aubergine", 20, 18, "Layer for fat mouthfeel substitute.");
  addProtein("Chicken nuggets", "Chickpea or tofu nuggets", 25, 10, "Panko air-fry.");
  addProtein("Fish fingers", "Tofu fingers + nori crumb", 20, 12, "Nori for sea flavour.");

  // 22 alcohol alternatives
  addAlcohol("Whisky on rocks", "Barley tea (mugi-cha) + smoked syrup", "Smoky aroma without ethanol.");
  addAlcohol("Beer", "Non-alcoholic beer (0.0%)", "Same ritual; check label for calories.");
  addAlcohol("Wine (red)", "Grape juice + sparkling water + tannins tea", "Dilute sweetness; optional tea tannins.");
  addAlcohol("Wine (white)", "White grape juice + lime + soda", "Spritzer style.");
  addAlcohol("Champagne / bubbly", "Sparkling apple or grape NA", "Festive pour.");
  addAlcohol("Gin & tonic", "NA gin alternative + tonic + citrus", "Botanicals without alcohol.");
  addAlcohol("Rum & cola", "Spiced molasses soda + cola", "Dark spice notes.");
  addAlcohol("Vodka soda", "Soda + cucumber + elderflower cordial", "Clean, light.");
  addAlcohol("Tequila shot ritual", "Pickled brine 'shot' + citrus cordial", "Social cue replacement—no alcohol.");
  addAlcohol("Cocktail umbrella drinks", "Fruit puree mocktails", "Same glassware, zero proof.");
  addAlcohol("IPA craving", "Hoppy sparkling water", "Bitter hop teas exist.");
  addAlcohol("Port / dessert wine", "Pomegranate molasses + grape juice reduction", "Rich, small glass.");
  addAlcohol("Sake", "Rice milk amazake (low/no alcohol traditional)", "Sweet rice drink—verify alcohol content.");
  addAlcohol("Brandy", "Warm spiced apple cider", "Cinnamon, clove, no booze.");
  addAlcohol("Liqueur coffee", "Coffee + orange zest syrup", "Depth without cream liqueur.");
  addAlcohol("Jäger-style herbal", "Herbal bitters in soda (non-alc)", "Read label—some bitters trace alcohol.");
  addAlcohol("Cider", "Sparkling pear or apple juice", "Chilled pint glass.");
  addAlcohol("Mead craving", "Honey lemon ginger tonic", "Honey flavour, not fermented.");
  addAlcohol("Soju / clear spirits", "Yuzu or plum cordial + soda", "Korean cafe style mocktails.");
  addAlcohol("Aperitif hour", "Shrubs (vinegar-fruit syrups) + soda", "Complex, adult flavour.");
  addAlcohol("Nightcap habit", "Warm turmeric oat milk", "Routine replacement, calming.");
  addAlcohol("Social pressure 'one drink'", "Club soda + bitters (verify NA) + lime", "Looks like a drink; stays your choice.");

  // Allergy-focused substitutes (20+)
  addAllergy("Peanuts", "Roasted chana + sunflower seed butter", "School-safe spreads; check cross-contact.");
  addAllergy("Tree nuts (almond)", "Pumpkin seed butter / tahini", "Sesame is another allergen—verify.");
  addAllergy("Dairy milk", "Fortified soy or oat milk", "Match calcium + B12 on label.");
  addAllergy("Dairy butter", "Vegan block butter (oil-based)", "Bake 1:1 in many recipes.");
  addAllergy("Dairy cheese", "Cashew cheese / soy cheese", "Cashew is tree nut—use soy if needed.");
  addAllergy("Egg (baking)", "Flax egg or aquafaba", "1 tbsp flax + 3 tbsp water per egg.");
  addAllergy("Egg (binding)", "Mashed banana or applesauce", "Sweeter profile—reduce sugar.");
  addAllergy("Wheat / gluten", "Jowar/bajra/rice roti; GF flour blend", "Use certified GF oats if oats used.");
  addAllergy("Soy", "Pea protein milk + coconut aminos", "Avoid tofu/tempeh; use pulses.");
  addAllergy("Sesame", "Sunflower seed tahini-style spread", "Label: tahini often sesame.");
  addAllergy("Shellfish", "Hearts of palm + nori (fish-free)", "No shellfish; verify iodine needs separately.");
  addAllergy("Fish", "Chickpea 'tuna' + dulse flakes", "Sea flavour from seaweed.");
  addAllergy("Mustard", "Turmeric + horseradish (small amt)", "Pungency differs—taste as you go.");
  addAllergy("Celery", "Fennel stalk (cooked) for body", "Not identical—use in soups.");
  addAllergy("Lupin", "Chickpea flour instead of lupin flour", "Both legumes—confirm with doctor if legume cross-reactivity.");
  addAllergy("Sulphites (wine)", "Fresh-pressed juice + soda", "Avoid dried fruits with sulphites.");
  addAllergy("Corn", "Arrowroot/tapioca starch for thickening", "Read labels—HFCS hidden in drinks.");
  addAllergy("Nightshades (tomato)", "Carrot-beet sauce base", "Pizza: pesto white base.");
  addAllergy("Nightshades (potato)", "Mashed cauliflower or sweet potato if tolerated", "Some avoid all nightshades—confirm.");
  addAllergy("Coconut", "Oat cream / soy cream", "Curry: seed-based pastes without coconut milk.");
  addAllergy("Strawberry / berry allergy", "Pear or apple compote", "Lower cross-reactivity profile for some.");
  addAllergy("Chocolate (milk)", "Carob chips + dairy-free dark", "Check facility for milk traces.");
  addAllergy("Yeast (baking)", "Baking powder quick breads", "Not for bread reliant on yeast rise.");

  const ins = db.prepare(`
    INSERT INTO substitutes (category, source_item, substitute_item, notes, protein_source_g, protein_sub_g, allergy_tag)
    VALUES (@category, @source_item, @substitute_item, @notes, @protein_source_g, @protein_sub_g, @allergy_tag)
  `);

  const tx = db.transaction((items) => {
    for (const r of items) ins.run(r);
  });

  tx(rows);
}
