export const PLAYER_COLORS = ["#e07a5f", "#81b29a", "#f2cc8f", "#a58ad9"];

export const CITIES = [
  { id: "stoke", name: "Stoke-on-Trent", x: 380, y: 70, slots: ["cotton", "pottery"] },
  { id: "stafford", name: "Stafford", x: 390, y: 185, slots: ["brewery", "pottery"] },
  { id: "derby", name: "Derby", x: 640, y: 120, slots: ["cotton", "brewery", "iron"] },
  { id: "nottingham", name: "Nottingham", x: 790, y: 150, isMerchant: true, slots: [] },
  { id: "burton", name: "Burton", x: 570, y: 245, slots: ["brewery", "coal"] },
  { id: "wolverhampton", name: "Wolverhampton", x: 300, y: 310, slots: ["mfg", "coal", "iron"] },
  { id: "birmingham", name: "Birmingham", x: 510, y: 370, slots: ["cotton", "mfg", "iron"] },
  { id: "coventry", name: "Coventry", x: 700, y: 385, slots: ["mfg", "coal", "pottery"] },
  { id: "dudley", name: "Dudley", x: 340, y: 405, slots: ["coal", "iron"] },
  { id: "kidderminster", name: "Kidderminster", x: 240, y: 460, slots: ["cotton", "coal"] },
  { id: "worcester", name: "Worcester", x: 390, y: 505, slots: ["cotton", "pottery"] },
  { id: "gloucester", name: "Gloucester", x: 140, y: 505, isMerchant: true, slots: [] }
];

export const LINKS = [
  { id: "l1", from: "stoke", to: "stafford", types: ["canal", "rail"] },
  { id: "l2", from: "stafford", to: "burton", types: ["canal", "rail"] },
  { id: "l3", from: "derby", to: "burton", types: ["canal", "rail"] },
  { id: "l4", from: "derby", to: "nottingham", types: ["canal", "rail"] },
  { id: "l5", from: "stafford", to: "wolverhampton", types: ["canal", "rail"] },
  { id: "l6", from: "burton", to: "birmingham", types: ["canal", "rail"] },
  { id: "l7", from: "wolverhampton", to: "birmingham", types: ["canal", "rail"] },
  { id: "l8", from: "wolverhampton", to: "dudley", types: ["canal", "rail"] },
  { id: "l9", from: "dudley", to: "birmingham", types: ["canal", "rail"] },
  { id: "l10", from: "birmingham", to: "coventry", types: ["canal", "rail"] },
  { id: "l11", from: "dudley", to: "kidderminster", types: ["canal", "rail"] },
  { id: "l12", from: "kidderminster", to: "worcester", types: ["canal", "rail"] },
  { id: "l13", from: "worcester", to: "birmingham", types: ["canal", "rail"] },
  { id: "l14", from: "kidderminster", to: "gloucester", types: ["canal", "rail"] }
];

export const INDUSTRY_COSTS = {
  cotton: { money: 12, coal: 0, iron: 0, vp: 5, income: 2, label: "Cotton Mill" },
  coal: { money: 5, coal: 0, iron: 0, vp: 1, income: 4, label: "Coal Mine" },
  iron: { money: 5, coal: 1, iron: 0, vp: 3, income: 3, label: "Iron Works" },
  mfg: { money: 8, coal: 1, iron: 0, vp: 3, income: 5, label: "Manuf. Goods" },
  pottery: { money: 17, coal: 0, iron: 1, vp: 10, income: 5, label: "Pottery" },
  brewery: { money: 5, coal: 0, iron: 1, vp: 4, income: 4, label: "Brewery" }
};

export function createShuffledDeck() {
  const deck = [];
  let uid = 1;
  CITIES.filter(c => !c.isMerchant).forEach(city => {
    for (let i = 0; i < 2; i++) {
      deck.push({ id: `c_${uid++}`, kind: "location", value: city.id, label: city.name });
    }
  });
  Object.keys(INDUSTRY_COSTS).forEach(ind => {
    for (let i = 0; i < 3; i++) {
      deck.push({ id: `c_${uid++}`, kind: "industry", value: ind, label: INDUSTRY_COSTS[ind].label });
    }
  });
  // Fisher-Yates shuffle
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
