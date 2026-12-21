export const STARTER_CARDS = [
  { key: "starter_1", name: "การ์ดเริ่มต้น #1", power: 1, set: "STARTER", ability: "" },
  { key: "starter_2", name: "การ์ดเริ่มต้น #2", power: 2, set: "STARTER", ability: "" }
];

export const DRAFT_POOL_A = [
  { key: "a_1", name: "ชื่อการ์ด A1", power: 2, set: "A", ability: "ข้อความสกิลตามการ์ดจริง" }
];

export const DRAFT_POOL_B = [
  { key: "b_1", name: "ชื่อการ์ด B1", power: 4, set: "B", ability: "ข้อความสกิลตามการ์ดจริง" }
];

export const DRAFT_POOL_C = [
  { key: "c_1", name: "ชื่อการ์ด C1", power: 6, set: "C", ability: "ข้อความสกิลตามการ์ดจริง" }
];

export const DRAFT_POOL = [
  ...DRAFT_POOL_A,
  ...DRAFT_POOL_B,
  ...DRAFT_POOL_C
];

export function cloneDeckWithIds(cards, prefix) {
  return cards.map((c, i) => ({
    ...c,
    id: `${prefix}_${i}_${Math.random().toString(36).slice(2, 6)}`
  }));
}

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
