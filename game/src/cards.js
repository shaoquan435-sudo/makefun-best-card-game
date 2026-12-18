// Card pool for Teahouse Cats: four suits, each with its own colour and shape,
// so a card reads at a glance by icon and colour, never by text alone.

const SUITS = {
  leaf:    { icon: "🍃", label: "Leaf",    color: "#3f9e4d", soft: "#e3f4e0" },
  fish:    { icon: "🐟", label: "Fish",    color: "#2b7bbb", soft: "#e0eef9" },
  lantern: { icon: "🏮", label: "Lantern", color: "#d8543c", soft: "#fbe7e0" },
  coin:    { icon: "🪙", label: "Coin",    color: "#c9930a", soft: "#faf0d2" },
};

// kind: strike = damage to the rival teahouse, mend = heal yourself,
// guard = shield that absorbs damage, draw = draw cards, coins = gain coins.
const CARD_POOL = [
  { name: "Miso the Greeter",   suit: "leaf",    cost: 1, kind: "strike", power: 2, face: "🐱", text: "Deal 2 damage." },
  { name: "Pudding Napper",     suit: "leaf",    cost: 2, kind: "mend",   power: 4, face: "😴", text: "Restore 4 life." },
  { name: "Bamboo Climber",     suit: "leaf",    cost: 3, kind: "strike", power: 5, face: "🎋", text: "Deal 5 damage." },
  { name: "Old Tea Master",     suit: "leaf",    cost: 4, kind: "mend",   power: 8, face: "🍵", text: "Restore 8 life." },
  { name: "Koi Chaser",         suit: "fish",    cost: 1, kind: "strike", power: 3, face: "🐈", text: "Deal 3 damage." },
  { name: "Pond Fisher",        suit: "fish",    cost: 2, kind: "draw",   power: 2, face: "🎣", text: "Draw 2 cards." },
  { name: "River Captain",      suit: "fish",    cost: 3, kind: "guard",  power: 6, face: "⚓", text: "Gain 6 shield." },
  { name: "Storm Sailor",       suit: "fish",    cost: 5, kind: "strike", power: 9, face: "🌊", text: "Deal 9 damage." },
  { name: "Lantern Lighter",    suit: "lantern", cost: 1, kind: "coins",  power: 2, face: "🕯️", text: "Gain 2 coins." },
  { name: "Festival Dancer",    suit: "lantern", cost: 2, kind: "strike", power: 4, face: "💃", text: "Deal 4 damage." },
  { name: "Night Watchcat",     suit: "lantern", cost: 3, kind: "guard",  power: 5, face: "🌙", text: "Gain 5 shield." },
  { name: "Firework Cub",       suit: "lantern", cost: 4, kind: "strike", power: 7, face: "🎆", text: "Deal 7 damage." },
  { name: "Coin Collector",     suit: "coin",    cost: 0, kind: "coins",  power: 1, face: "🧧", text: "Gain 1 coin." },
  { name: "Market Hagler",      suit: "coin",    cost: 2, kind: "draw",   power: 1, face: "🧺", text: "Draw 1 card, gain 1 coin.", bonusCoins: 1 },
  { name: "Golden Abacus",      suit: "coin",    cost: 3, kind: "coins",  power: 4, face: "🧮", text: "Gain 4 coins." },
  { name: "Treasure Guardian",  suit: "coin",    cost: 5, kind: "guard",  power: 9, face: "🦁", text: "Gain 9 shield." },
];

let nextId = 1;

/** Build a shuffled 30-card deck from the pool (two copies, trimmed). */
function buildDeck(random) {
  const cards = [];
  for (const def of CARD_POOL) {
    cards.push({ ...def, id: nextId++ });
    cards.push({ ...def, id: nextId++ });
  }
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return cards.slice(0, 30);
}

/** Small deterministic PRNG so screenshot seeds replay the same deal. */
function seededRandom(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
