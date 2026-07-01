/** Best-effort emoji for an ingredient name; falls back to a plate.
 *  Purely decorative — a bullet would be acceptable too (per spec). */
const MAP: Array<[RegExp, string]> = [
  [/salmon|fish|tuna|cod/i, '🐟'],
  [/chicken|poultry/i, '🍗'],
  [/beef|steak|meat/i, '🥩'],
  [/egg/i, '🥚'],
  [/milk|cream|yogurt/i, '🥛'],
  [/cheese/i, '🧀'],
  [/butter/i, '🧈'],
  [/lemon|lime/i, '🍋'],
  [/garlic/i, '🧄'],
  [/onion/i, '🧅'],
  [/tomato/i, '🍅'],
  [/pepper|chili/i, '🌶️'],
  [/carrot/i, '🥕'],
  [/potato/i, '🥔'],
  [/mushroom/i, '🍄'],
  [/rice/i, '🍚'],
  [/bread|toast|flour|dough/i, '🍞'],
  [/pasta|noodle|spaghetti/i, '🍝'],
  [/salt|dill|herb|spice|basil|parsley/i, '🌿'],
  [/sugar|honey/i, '🍯'],
  [/chocolate|cocoa/i, '🍫'],
  [/berry|blueberry|strawberry/i, '🫐'],
  [/apple/i, '🍎'],
  [/banana/i, '🍌'],
  [/oil|olive/i, '🫒'],
  [/water/i, '💧'],
];

export function ingredientEmoji(name: string): string {
  for (const [re, emoji] of MAP) {
    if (re.test(name)) return emoji;
  }
  return '🍽️';
}
