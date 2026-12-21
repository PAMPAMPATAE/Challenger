export const STARTER_CARDS = [
  { key: "recruit", name: "ทหารฝึกหัด", power: 1, set: "Basic", ability: "" },
  { key: "recruit", name: "ทหารฝึกหัด", power: 1, set: "Basic", ability: "" },
  { key: "dog", name: "หมาคู่ใจ", power: 2, set: "City", ability: "+1 พลังเมื่อถือธง" },
  { key: "talent", name: "ดาวรุ่ง", power: 2, set: "Show", ability: "" },
  { key: "champion", name: "แชมป์เปี้ยน", power: 3, set: "Basic", ability: "การ์ดหลักของทีม" },
  { key: "rookie", name: "หน้าใหม่", power: 1, set: "City", ability: "" }
];

export const DRAFT_POOL = [
  { key: "knight", name: "อัศวินเหล็ก", power: 4, set: "Castle", ability: "+2 พลังเมื่อป้องกันธง" },
  { key: "ninja", name: "นินจาเงา", power: 3, set: "Shadow", ability: "+1 พลังเมื่อเป็นผู้ท้าชิง" },
  { key: "robot", name: "หุ่นรบ MK-2", power: 5, set: "Lab", ability: "พลังโจมตีสูง" },
  { key: "siren", name: "ไซเรน", power: 2, set: "Sea", ability: "ป้องกันได้เหนียวแน่น +2" },
  { key: "wizard", name: "จอมเวทไฟ", power: 4, set: "Castle", ability: "+1 พลังเมื่อเป็นฝ่ายบุก" },
  { key: "clown", name: "ตัวตลกป่วน", power: 1, set: "Show", ability: "เพิ่มโชคให้ทีม +2" },
  { key: "giant", name: "ยักษ์หิน", power: 6, set: "Castle", ability: "พลังมหาศาล แต่กินที่นั่ง" },
  { key: "bandit", name: "โจรปล้นธง", power: 3, set: "City", ability: "+2 พลังเมื่อแย่งธง" },
  { key: "drummer", name: "มือกลองศึก", power: 2, set: "Show", ability: "+1 พลังปลุกใจ" },
  { key: "ufo", name: "ยูเอฟโอ", power: 5, set: "Space", ability: "พลังต่างดาวสุดแกร่ง" }
];

export function cloneDeckWithIds(cards, prefix) {
  return cards.map((c, i) => ({ ...c, id: `${prefix}_${i}_${Math.random().toString(36).slice(2, 6)}` }));
}

export function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
