export const STARTER_CARDS = [
  {
    key: "recruit",
    name: "ทหารฝึกหัด",
    power: 1,
    set: "Basic",
    tier: "A",
    ability: "",
    effect: null
  },
  {
    key: "champion",
    name: "แชมป์เปี้ยน",
    power: 3,
    set: "Basic",
    tier: "A",
    ability: "",
    effect: null
  }
];

export const DRAFT_POOL_A = [
  {
    key: "a_dog",
    name: "หมาคู่ใจ",
    power: 2,
    set: "City",
    tier: "A",
    ability: "+1 พลังเมื่อถือธง",
    effect: { type: "flag_bonus", bonus: 1 }
  },
  {
    key: "a_jester",
    name: "ตัวตลกป่วน",
    power: 1,
    set: "Show",
    tier: "A",
    ability: "+2 พลังเมื่อจั่วใบแรก",
    effect: { type: "first_draw_bonus", bonus: 2 }
  },
  {
    key: "a_thief",
    name: "โจรปล้นธง",
    power: 3,
    set: "City",
    tier: "A",
    ability: "+2 พลังเมื่อแย่งธง",
    effect: { type: "attack_bonus", bonus: 2 }
  },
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
    key: "b_knight",
    name: "อัศวินเหล็ก",
    power: 4,
    set: "Castle",
    tier: "B",
    ability: "+2 พลังเมื่อป้องกันธง",
    effect: { type: "flag_bonus", bonus: 2 }
  },
  {
    key: "b_ninja",
    name: "นินจาเงา",
    power: 3,
    set: "Shadow",
    tier: "B",
    ability: "+1 พลังเมื่อเป็นผู้ท้าชิง",
    effect: { type: "attack_bonus", bonus: 1 }
  },
  {
    key: "b_mage",
    name: "จอมเวทไฟ",
    power: 4,
    set: "Castle",
    tier: "B",
    ability: "+1 พลังเมื่อเป็นฝ่ายบุก",
    effect: { type: "attack_bonus", bonus: 1 }
  },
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
    key: "c_golem",
    name: "ยักษ์หิน",
    power: 6,
    set: "Castle",
    tier: "C",
    ability: "พลังสูงมาก แต่กินที่ม้านั่ง",
    effect: { type: "heavy_flag", bonus: 0 }
  },
  {
    key: "c_ufo",
    name: "ยูเอฟโอจู่โจม",
    power: 5,
    set: "Space",
    tier: "C",
    ability: "+1 พลังเมื่อรวมกองทัพ",
    effect: { type: "attack_bonus", bonus: 1 }
  },
  {
    key: "c_mech",
    name: "หุ่นรบ MK-2",
    power: 5,
    set: "Lab",
    tier: "C",
    ability: "โจมตีหนักในรอบท้าย",
    effect: { type: "flag_or_attack_bonus", bonus: 2 }
  },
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
