// Teahouse Cats — game state and turn flow.
// You vs the rival keeper: spend coins on cards, drop their teahouse to 0 life.


const root = document.getElementById("app");
const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed") ?? Date.now() % 100000);
const shot = params.get("shot"); // title | play | win | lose, for screenshots

let audio = null;
function blip(freq) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.18);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.2);
  } catch { /* sound is decoration */ }
}

function newSide(random) {
  return {
    life: 20, maxLife: 20, shield: 0, coins: 0, turn: 0,
    deck: buildDeck(random), hand: [],
  };
}

function draw(side, n) {
  for (let i = 0; i < n && side.deck.length > 0 && side.hand.length < 8; i++) {
    side.hand.push(side.deck.pop());
  }
}

let state;
function newGame() {
  const random = seededRandom(seed);
  state = {
    me: newSide(random), foe: newSide(random),
    turn: "me", round: 1, over: false, winner: null,
    log: "The market opens. Play a glowing card, or end your turn.",
    lastPlayed: [],
  };
  draw(state.me, 5);
  draw(state.foe, 5);
  startTurn(state.me);
}

function startTurn(side) {
  side.turn += 1;
  side.coins += Math.min(3 + Math.floor(side.turn / 2), 8);
  draw(side, 1);
}

function applyCard(card, me, foe, who) {
  me.coins -= card.cost;
  me.hand = me.hand.filter((c) => c.id !== card.id);
  state.lastPlayed = [card];
  switch (card.kind) {
    case "strike": {
      const absorbed = Math.min(foe.shield, card.power);
      foe.shield -= absorbed;
      foe.life -= card.power - absorbed;
      state.log = `${who} plays ${card.name}: ${card.power} damage${absorbed ? ` (${absorbed} blocked)` : ""}.`;
      blip(220);
      break;
    }
    case "mend":
      me.life = Math.min(me.maxLife, me.life + card.power);
      state.log = `${who} plays ${card.name}: restored ${card.power} life.`;
      blip(660);
      break;
    case "guard":
      me.shield += card.power;
      state.log = `${who} plays ${card.name}: +${card.power} shield.`;
      blip(440);
      break;
    case "draw":
      draw(me, card.power);
      if (card.bonusCoins) me.coins += card.bonusCoins;
      state.log = `${who} plays ${card.name}: drew ${card.power} card${card.power > 1 ? "s" : ""}.`;
      blip(880);
      break;
    case "coins":
      me.coins += card.power;
      state.log = `${who} plays ${card.name}: +${card.power} coins.`;
      blip(990);
      break;
  }
  if (foe.life <= 0) {
    state.over = true;
    state.winner = me === state.me ? "me" : "foe";
  }
}

function show() {
  if (state.over) renderEnd(root, state, () => { newGame(); show(); });
  else renderTable(root, state, { onPlay: playMine, onEndTurn: endMyTurn });
}

function playMine(card) {
  if (state.turn !== "me" || state.over || card.cost > state.me.coins) return;
  applyCard(card, state.me, state.foe, "You");
  show();
}

function endMyTurn() {
  if (state.turn !== "me" || state.over) return;
  state.turn = "foe";
  startTurn(state.foe);
  state.log = "The rival keeper considers the market…";
  show();
  setTimeout(aiStep, 650);
}

function aiStep() {
  if (state.over) { show(); return; }
  const card = chooseAiCard(state.foe, state.me);
  if (card) {
    applyCard(card, state.foe, state.me, "Rival");
    show();
    if (!state.over) setTimeout(aiStep, 750);
    return;
  }
  state.turn = "me";
  state.round += 1;
  startTurn(state.me);
  state.log = `Round ${state.round}. Your move — you have ${state.me.coins} coins.`;
  show();
}

document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "e") endMyTurn();
});

// Screenshot presets: real states of the real game, dealt from the seed.
function preset(name) {
  newGame();
  if (name === "play") {
    state.round = 4;
    state.me.life = 14; state.me.shield = 5; state.me.coins = 6;
    state.foe.life = 11; state.foe.shield = 3; state.foe.coins = 2;
    state.log = "Rival plays Festival Dancer: 4 damage. Your move — 6 coins to spend.";
    state.lastPlayed = [{ ...CARD_POOL.find((c) => c.name === "Festival Dancer"), id: 9999 }];
    show();
  } else if (name === "win" || name === "lose") {
    state.round = 7;
    state.over = true;
    state.winner = name === "win" ? "me" : "foe";
    state.me.life = name === "win" ? 9 : 0;
    state.foe.life = name === "win" ? 0 : 6;
    show();
  }
}

if (shot === "title") {
  renderTitle(root, () => { newGame(); show(); });
} else if (shot) {
  preset(shot);
} else {
  renderTitle(root, () => { newGame(); show(); });
}
