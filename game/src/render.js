// DOM rendering for Teahouse Cats: title screen, the table with both hands,
// score/life banners, and the win/loss screens.


const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

function cardElement(card, { playable = false, onPlay = null } = {}) {
  const suit = SUITS[card.suit];
  const node = el("button", "card" + (playable ? " playable" : ""));
  node.style.setProperty("--suit", suit.color);
  node.style.setProperty("--soft", suit.soft);
  node.disabled = !playable;
  node.setAttribute("aria-label", `${card.name}, cost ${card.cost}, ${card.text}`);

  const top = el("div", "card-top");
  top.append(el("span", "cost", `🪙${card.cost}`), el("span", "suit-icon", suit.icon));
  const face = el("div", "card-face", card.face);
  const name = el("div", "card-name", card.name);
  const text = el("div", "card-text", card.text);
  const kind = el("div", "card-kind", `${suit.label} · ${card.kind}`);
  node.append(top, face, name, text, kind);
  if (onPlay) node.addEventListener("click", () => onPlay(card));
  return node;
}

function cardBack() {
  const node = el("div", "card back");
  node.append(el("span", "back-paw", "🐾"));
  return node;
}

function keeperBanner(who, side, active) {
  const bar = el("div", "banner" + (active ? " active" : ""));
  bar.append(
    el("span", "who", who),
    el("span", "stat life", `❤️ ${side.life}/${side.maxLife}`),
    el("span", "stat shield", `🛡️ ${side.shield}`),
    el("span", "stat coins", `🪙 ${side.coins}`),
    el("span", "stat deck", `🂠 ${side.deck.length}`),
  );
  const lifeBar = el("div", "life-bar");
  const fill = el("div", "life-fill");
  fill.style.width = `${Math.max(0, (side.life / side.maxLife) * 100)}%`;
  lifeBar.append(fill);
  bar.append(lifeBar);
  return bar;
}

function renderTitle(root, onStart) {
  root.replaceChildren();
  const screen = el("section", "screen title-screen");
  screen.append(
    el("div", "title-cats", "🐱 🍵 🐱"),
    el("h1", "game-title", "Teahouse Cats"),
    el("p", "tagline", "A card duel for the busiest teahouse in the market."),
  );
  const rules = el("div", "rules");
  rules.innerHTML =
    "<h2>How to play</h2>" +
    "<p>You and the rival keeper each guard a teahouse with <b>20 life</b>. " +
    "Every turn you gain coins (3, then more as the market wakes) and draw a card. " +
    "Click a glowing card to play it: <b>strike</b> the rival, <b>mend</b> your house, " +
    "<b>guard</b> with shield, <b>draw</b> cards, or <b>bank coins</b> for a bigger play. " +
    "Four suits — 🍃 Leaf, 🐟 Fish, 🏮 Lantern, 🪙 Coin. " +
    "First teahouse to fall loses. Press <b>E</b> to end your turn.</p>";
  const start = el("button", "big-button", "▶  Open the teahouse");
  start.addEventListener("click", onStart);
  screen.append(rules, start);
  root.append(screen);
}

function renderTable(root, state, { onPlay, onEndTurn }) {
  root.replaceChildren();
  const table = el("section", "screen table-screen");

  table.append(keeperBanner("🏮 Rival Keeper", state.foe, state.turn === "foe"));
  const foeHand = el("div", "hand foe-hand");
  for (let i = 0; i < state.foe.hand.length; i++) foeHand.append(cardBack());
  table.append(foeHand);

  const middle = el("div", "middle");
  const log = el("div", "log", state.log);
  const played = el("div", "played-row");
  for (const card of state.lastPlayed) {
    const mini = cardElement(card);
    mini.classList.add("mini");
    played.append(mini);
  }
  middle.append(el("div", "turn-label", `Round ${state.round}`), played, log);
  table.append(middle);

  const myHand = el("div", "hand my-hand");
  for (const card of state.me.hand) {
    const playable = state.turn === "me" && card.cost <= state.me.coins && !state.over;
    myHand.append(cardElement(card, { playable, onPlay }));
  }
  table.append(myHand);
  table.append(keeperBanner("🍵 You", state.me, state.turn === "me"));

  const controls = el("div", "controls");
  const end = el("button", "big-button", "End turn  (E)");
  end.disabled = state.turn !== "me" || state.over;
  end.addEventListener("click", onEndTurn);
  controls.append(end);
  table.append(controls);
  root.append(table);
}

function renderEnd(root, state, onRestart) {
  root.replaceChildren();
  const won = state.winner === "me";
  const screen = el("section", "screen end-screen " + (won ? "won" : "lost"));
  screen.append(
    el("div", "end-art", won ? "🏆🐱🎉" : "🌧️🐱🍂"),
    el("h1", "game-title", won ? "Your teahouse wins!" : "Your teahouse falls…"),
    el("p", "tagline", won
      ? `The rival keeper bows out in round ${state.round}. The market is yours, and the cats are fed.`
      : `The rival keeper takes the market in round ${state.round}. Brew another pot and try again.`),
    el("p", "final-score", `Final life — You ❤️ ${Math.max(0, state.me.life)} · Rival ❤️ ${Math.max(0, state.foe.life)}`),
  );
  const again = el("button", "big-button", "↻  Play again");
  again.addEventListener("click", onRestart);
  screen.append(again);
  root.append(screen);
}
