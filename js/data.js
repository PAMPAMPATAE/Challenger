export const STARTER_CARDS = [
  {
    key: "recruit",
    name: "ทหารฝึกหัด",
    power: 1,
    set: "STARTER",
    tier: "A",
    ability: "",
    effect: null
  },
  {
    key: "champion",
    name: "แชมป์เปี้ยน",
    power: 3,
    set: "STARTER",
    tier: "A",
    ability: "",
    effect: null
  }
];

export const DRAFT_POOL_A = [
  {
    key: "hermit",
    name: "ฤาษีปราสาท",
    power: 2,
    set: "Castle",
    tier: "A",
    ability: "+2 พลังหากไม่มีการ์ดเมืองบนม้านั่ง",
    effect: { type: "bench_missing_set", targetSet: "City", bonus: 2 }
  },
  {
    key: "jester",
    name: "ตัวตลกคณะละคร",
    power: 1,
    set: "Show",
    tier: "A",
    ability: "+3 พลังหากมีการ์ดพลัง 1 บนม้านั่ง",
    effect: { type: "bench_has_power", power: 1, bonus: 3 }
  },
  {
    key: "stable_boy",
    name: "เด็กดูแลคอก",
    power: 2,
    set: "City",
    tier: "A",
    ability: "+1 พลังต่อการ์ดพลัง 3 บนม้านั่ง",
    effect: { type: "bench_count_power", power: 3, perCard: 1 }
  }
];

export const DRAFT_POOL_B = [
  {
    key: "ufo",
    name: "ยูเอฟโอ",
    power: 4,
    set: "Space",
    tier: "B",
    ability: "เสริมพลังกองทัพในรอบถัดไป",
    effect: { type: "flag_or_attack_bonus", bonus: 1 }
  },
  {
    key: "necromancer",
    name: "จอมขมังเวท",
    power: 2,
    set: "Haunted",
    tier: "B",
    ability: "ดึงการ์ดจากม้านั่งกลับมาช่วย",
    effect: { type: "bench_count_set", targetSet: "Haunted", perCard: 1 }
  }
];

export const DRAFT_POOL_C = [
  {
    key: "illusionist",
    name: "นักมายากล",
    power: 5,
    set: "Show",
    tier: "C",
    ability: "พลังแปรผันตามพื้นที่ว่างบนม้านั่ง",
    effect: { type: "empty_bench_bonus", perSlot: 1 }
  }
];

export const DRAFT_POOL = [
  ...DRAFT_POOL_A,
  ...DRAFT_POOL_B,
  ...DRAFT_POOL_C
];

export function getDraftPoolForRound(round) {
  if (round <= 2) return DRAFT_POOL_A;
  if (round <= 5) return DRAFT_POOL_B;
  return DRAFT_POOL_C;
}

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
