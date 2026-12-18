// The rival teahouse keeper: a readable, counterable AI.
// It heals when hurt, guards when you threaten lethal, banks coins early,
// and otherwise spends its coins on the biggest strike it can afford.

function scoreCard(card, me, foe) {
  switch (card.kind) {
    case "strike":
      // Lethal is always taken; big strikes are worth more than face value.
      if (card.power >= foe.life + foe.shield) return 100 + card.power;
      return card.power * 2;
    case "mend":
      // Only worth it once the teahouse is actually hurt.
      return me.life <= 12 ? card.power * 1.8 : card.power * 0.4;
    case "guard":
      return foe.hand.length >= 4 ? card.power * 1.4 : card.power * 0.9;
    case "draw":
      return 5 + card.power;
    case "coins":
      // Banking early snowballs; late it is nearly dead.
      return me.turn <= 4 ? card.power * 2.2 : card.power * 0.8;
    default:
      return 0;
  }
}

/** Pick the AI's next card to play, or null to end its turn. */
function chooseAiCard(me, foe) {
  const affordable = me.hand.filter((c) => c.cost <= me.coins);
  if (affordable.length === 0) return null;
  affordable.sort((a, b) => scoreCard(b, me, foe) - scoreCard(a, me, foe));
  const best = affordable[0];
  // Hold a heal rather than waste it at full life.
  if (best.kind === "mend" && me.life >= me.maxLife - 1) {
    const other = affordable.find((c) => c.kind !== "mend");
    return other ?? null;
  }
  return best;
}
