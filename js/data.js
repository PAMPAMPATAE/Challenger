export const MAP_CARDS = [
  {
    key: "map_red",
    color: "Red",
    name: "แผนที่แดง (สนามปะทะดุเดือด)",
    ability: "+1 พลังเมื่อเป็นฝ่ายบุก/แย่งธง",
    attackerBonus: 1,
    defenderBonus: 0,
    roundTiers: ["A", "A", "B", "B", "B", "C", "C"]
  },
  {
    key: "map_green",
    color: "Green",
    name: "แผนที่เขียว (แนวป้องกันธรรมชาติ)",
    ability: "+1 พลังเมื่อถือธงป้องกัน",
    attackerBonus: 0,
    defenderBonus: 1,
    roundTiers: ["A", "B", "A", "B", "C", "B", "C"]
  },
  {
    key: "map_blue",
    color: "Blue",
    name: "แผนที่น้ำเงิน (น่านน้ำชิงธง)",
    ability: "การ์ดสายน้ำ/ทะเล +1 พลัง",
    attackerBonus: 0,
    defenderBonus: 0,
    setBonus: { sets: ["Sea"], bonus: 1 },
    roundTiers: ["A", "A", "A", "B", "B", "C", "C"]
  },
  {
    key: "map_yellow",
    color: "Yellow",
    name: "แผนที่เหลือง (เวทีโชว์และสปอตไลต์)",
    ability: "การ์ดสายโชว์/เมือง +1 พลัง",
    attackerBonus: 0,
    defenderBonus: 0,
    setBonus: { sets: ["Show", "City"], bonus: 1 },
    roundTiers: ["A", "B", "B", "A", "C", "B", "C"]
  }
];

export const STARTER_CARDS = [
  { key: "newcomer", name: "หน้าใหม่", power: 1, set: "Starter", tier: "S", ability: "การ์ดเริ่มต้น" },
  { key: "talent", name: "ดาวรุ่ง", power: 2, set: "Starter", tier: "S", ability: "การ์ดเริ่มต้น" },
  { key: "dog", name: "หมาคู่ใจ", power: 3, set: "Starter", tier: "S", ability: "การ์ดเริ่มต้น" },
  { key: "champion", name: "แชมป์เปี้ยน", power: 4, set: "Starter", tier: "S", ability: "การ์ดเริ่มต้น" }
];

export function createStarterDeck(prefix = "starter") {
  const counts = [
    { card: STARTER_CARDS[0], count: 4 }, // หน้าใหม่ (1)
    { card: STARTER_CARDS[1], count: 3 }, // ดาวรุ่ง (2)
    { card: STARTER_CARDS[2], count: 2 }, // หมาคู่ใจ (3)
    { card: STARTER_CARDS[3], count: 1 }  // แชมป์เปี้ยน (4)
  ];

  const deck = [];
  counts.forEach(({ card, count }, groupIdx) => {
    for (let i = 0; i < count; i++) {
      deck.push({
        ...card,
        id: `${prefix}_${groupIdx}_${i}_${Math.random().toString(36).slice(2, 6)}`
      });
    }
  });
  return deck;
}

export const DRAFT_POOL_A = [
  { key: "treasure", name: "หีบสมบัติ", power: 2, set: "Sea", tier: "A", ability: "เมื่อถือธง: การ์ดนี้ +2 พลัง" },
  { key: "merman", name: "มนุษย์เงือก", power: 1, set: "Sea", tier: "A", ability: "หากมีอย่างน้อย 1 เซตบนม้านั่ง การ์ดนี้ +1 พลัง" },
  { key: "sailor", name: "กะลาสีเรือ", power: 2, set: "Sea", tier: "A", ability: "ค้นหากองการ์ด เลือก 1 ใบวางบนกอง" },
  { key: "parrot", name: "นกแก้ว", power: 3, set: "Sea", tier: "A", ability: "จั่วซ้ำ / คอมโบ 2x" },
  { key: "hermit", name: "ฤาษี", power: 2, set: "Castle", tier: "A", ability: "หากไม่มีการ์ดบนม้านั่ง การ์ดนี้ +2 พลัง" },
  { key: "jester", name: "ตัวตลก", power: 1, set: "Show", tier: "A", ability: "หากมีฐานพลัง 1 บนม้านั่ง การ์ดนี้ +3 พลัง" },
  { key: "stable_boy", name: "เด็กดูแลคอก", power: 2, set: "City", tier: "A", ability: "+1 พลังต่อการ์ดฐานพลัง 3 บนม้านั่ง" },
  { key: "makeup_artist", name: "ช่างแต่งหน้า", power: 1, set: "Show", tier: "A", ability: "จากม้านั่ง: การ์ดฐานพลัง <=2 -1 พลังช่วงโจมตี" },
  { key: "movie_star", name: "ดาราดัง", power: 2, set: "Show", tier: "A", ability: "นำหน้าใหม่สูงสุด 2 ใบจากกองหรือม้านั่ง" },
  { key: "gangster", name: "แก๊งสเตอร์", power: 2, set: "City", tier: "A", ability: "ช่วงโจมตี: การ์ดนี้ +2 พลัง" },
  { key: "cat", name: "แมว", power: 3, set: "City", tier: "A", ability: "คอมโบ 3x" },
  { key: "vendor", name: "พ่อค้าแม่ค้า", power: 2, set: "City", tier: "A", ability: "จากม้านั่ง: การ์ดคุณ +1 พลัง" },
  { key: "butler", name: "พ่อบ้าน", power: 1, set: "Haunted", tier: "A", ability: "ย้ายการ์ดสูงสุด 2 ใบจากม้านั่งไปกองทิ้ง" },
  { key: "spider", name: "แมงมุม", power: 3, set: "Haunted", tier: "A", ability: "คอมโบ 2x" },
  { key: "shapeshifter", name: "ผู้แปลงร่าง", power: 2, set: "Lab", tier: "A", ability: "เมื่อถูกเลือก: อาจนำการ์ดจากกองมาแทน" },
  { key: "ai_bot", name: "เอไอ", power: 2, set: "Lab", tier: "A", ability: "จากม้านั่ง: การ์ดฐานพลัง 2 +1 พลัง" }
];

export const DRAFT_POOL_B = [
  { key: "cook", name: "พ่อครัว", power: 2, set: "Sea", tier: "B", ability: "จากม้านั่ง: การ์ดผู้ถือธง +1 พลัง" },
  { key: "lifeguard", name: "ไลฟ์การ์ด", power: 4, set: "Sea", tier: "B", ability: "หากมีใบเดียวในกอง การ์ดนี้ +2 พลัง" },
  { key: "navigator", name: "ต้นหนเรือ", power: 4, set: "Sea", tier: "B", ability: "ดู 2 ใบแรกของกอง จัดลำดับใหม่" },
  { key: "shark", name: "ฉลาม", power: 5, set: "Sea", tier: "B", ability: "คอมโบ 2x" },
  { key: "pig", name: "หมู", power: 3, set: "City", tier: "B", ability: "คอมโบ 3x" },
  { key: "blacksmith", name: "ช่างตีเหล็ก", power: 3, set: "Castle", tier: "B", ability: "จากม้านั่ง: การ์ดของคุณ -1 พลัง" },
  { key: "sorcerer", name: "จอมเวท", power: 4, set: "Castle", tier: "B", ability: "วางการ์ดฐานพลัง <=3 จากม้านั่งลงกองทิ้ง" },
  { key: "knight", name: "อัศวิน", power: 3, set: "Castle", tier: "B", ability: "ช่วงโจมตี: -1 พลังต่อถ้วยของคู่แข่ง" },
  { key: "horse", name: "ม้า", power: 5, set: "City", tier: "B", ability: "คอมโบ 3x" },
  { key: "reporter", name: "นักข่าว", power: 2, set: "Show", tier: "B", ability: "ดู 2 ใบแรกของกอง เลือก 1 ใบ" },
  { key: "mascot", name: "มาสคอต", power: 2, set: "Show", tier: "B", ability: "+1 พลังต่อเซตที่ต่างกันบนม้านั่ง" },
  { key: "director", name: "ผู้กำกับ", power: 4, set: "Show", tier: "B", ability: "จากม้านั่ง: การ์ด 4 ใบ -1 พลังช่วงโจมตี" },
  { key: "cowboy", name: "คาวบอย", power: 3, set: "City", tier: "B", ability: "เมื่อเสียธง: คู่แข่งวางการ์ดบนสุดลงม้านั่ง" },
  { key: "comic_character", name: "ตัวละครการ์ตูน", power: 4, set: "Show", tier: "B", ability: "เมื่อเสียธง: การ์ดถัดไป -2 พลัง" },
  { key: "pony", name: "ม้าแคระ", power: 3, set: "City", tier: "B", ability: "คอมโบ 2x" },
  { key: "pyrotechnician", name: "ช่างพลุ", power: 4, set: "Show", tier: "B", ability: "หากมีใบเดียวในกอง จั่วเพิ่ม 2 ใบ" },
  { key: "clairvoyant", name: "นักพยากรณ์", power: 4, set: "Show", tier: "B", ability: "เมื่อเสียธง: ค้นหากองการ์ด 1 ใบ" },
  { key: "mime", name: "นักแสดงใบ้", power: 1, set: "Show", tier: "B", ability: "-1 พลังต่อช่องว่างบนม้านั่ง" },
  { key: "rubber_duck", name: "เป็ดยาง", power: 5, set: "Sea", tier: "B", ability: "[ตรวจสอบข้อความบนการ์ดจริง]" },
  { key: "necromancer", name: "จอมขมังเวท", power: 3, set: "Haunted", tier: "B", ability: "วางการ์ดฐานพลัง <=7 จากม้านั่งบนกอง" },
  { key: "ghost", name: "ผี", power: 1, set: "Haunted", tier: "B", ability: "คู่แข่งวางการ์ดบนสุดลงกองทิ้ง" },
  { key: "teenager", name: "วัยรุ่น", power: 2, set: "City", tier: "B", ability: "-1 พลังต่อการ์ดเซตเดียวกันบนม้านั่ง" },
  { key: "bat", name: "ค้างคาว", power: 5, set: "Haunted", tier: "B", ability: "[ตรวจสอบข้อความบนการ์ดจริง]" },
  { key: "cow", name: "วัว", power: 3, set: "City", tier: "B", ability: "คอมโบ 3x" },
  { key: "band", name: "วงดนตรี", power: 3, set: "Show", tier: "B", ability: "จากม้านั่ง: การ์ดของคุณ +1 พลัง" },
  { key: "clones", name: "โคลน", power: 4, set: "Lab", tier: "B", ability: "เมื่อถูกเลือก: รับ 1 ถ้วย" },
  { key: "ufo", name: "ยูเอฟโอ", power: 3, set: "Space", tier: "B", ability: "วางการ์ดบนสุดจากกองเลเวล B ใต้กอง" },
  { key: "hologram", name: "โฮโลแกรม", power: 4, set: "Lab", tier: "B", ability: "คู่แข่งวางการ์ดจากกองเลเวล A ใต้กอง" }
];

export const DRAFT_POOL_C = [
  { key: "siren", name: "ไซเรน", power: 6, set: "Sea", tier: "C", ability: "อาจนำการ์ดจากม้านั่งคู่แข่งลงกองทิ้ง" },
  { key: "submarine", name: "เรือดำน้ำ", power: 9, set: "Sea", tier: "C", ability: "วางการ์ดล่างสุดของกองลงกองทิ้ง" },
  { key: "kraken", name: "คราเคน", power: 7, set: "Sea", tier: "C", ability: "คอมโบ 2x" },
  { key: "prince", name: "เจ้าชาย", power: 5, set: "Castle", tier: "C", ability: "เมื่อเสียธง: วางการ์ดนี้ลงกองทิ้ง" },
  { key: "bard", name: "นักกวี", power: 4, set: "Castle", tier: "C", ability: "จากม้านั่ง: การ์ดของคุณ -1 ช่วงโจมตี" },
  { key: "dragon", name: "มังกร", power: 7, set: "Castle", tier: "C", ability: "คอมโบ 2x" },
  { key: "fan_bus", name: "รถบัสแฟนคลับ", power: 6, set: "Show", tier: "C", ability: "หากมี >=3 ถ้วย รับ 2 ถ้วย" },
  { key: "lion", name: "สิงโต", power: 5, set: "Show", tier: "C", ability: "คอมโบ 2x" },
  { key: "heroine", name: "นางเอก", power: 5, set: "Show", tier: "C", ability: "เมื่อถือธง: รับ 2 ถ้วย" },
  { key: "villain", name: "ตัวร้าย", power: 10, set: "Show", tier: "C", ability: "วางการ์ดจากกองเลเวล A บนสุด" },
  { key: "t_rex", name: "ทีเร็กซ์", power: 7, set: "Lab", tier: "C", ability: "คอมโบ 2x" },
  { key: "clown", name: "ตัวตลกใหญ่", power: 1, set: "Show", tier: "C", ability: "เมื่อเสียธง: รับ 2 ถ้วย" },
  { key: "juggler", name: "นักเล่นกล", power: 2, set: "Show", tier: "C", ability: "ดู 2 ใบแรกของกอง สลับลำดับได้" },
  { key: "illusionist", name: "นักมายากล", power: 5, set: "Show", tier: "C", ability: "เมื่อถือธง: -1 ต่อช่องว่างบนม้านั่ง" },
  { key: "bumper_car", name: "รถบั๊ม", power: 6, set: "Show", tier: "C", ability: "ดู 3 ใบแรกของกอง" },
  { key: "teddy_bear", name: "ตุ๊กตาหมี", power: 7, set: "Haunted", tier: "C", ability: "คอมโบ 2x" },
  { key: "skeleton", name: "โครงกระดูก", power: 2, set: "Haunted", tier: "C", ability: "เมื่อถือธง: -1 ต่อการ์ดเลเวล C" },
  { key: "vampire", name: "แวมไพร์", power: 4, set: "Haunted", tier: "C", ability: "นำการ์ดเลเวล B จากม้านั่งวางบนกอง" },
  { key: "vacuum_cleaner", name: "เครื่องดูดฝุ่น", power: 5, set: "Lab", tier: "C", ability: "ย้ายการ์ดสูงสุด 3 ใบจากม้านั่งไปกองทิ้ง" },
  { key: "werewolf", name: "มนุษย์หมาป่า", power: 7, set: "Haunted", tier: "C", ability: "คอมโบ 2x" },
  { key: "rescue_pod", name: "ยานกู้ภัย", power: 1, set: "Space", tier: "C", ability: "เมื่อเสียธง: นำการ์ดนี้กลับกอง" },
  { key: "alien", name: "เอเลี่ยน", power: 5, set: "Space", tier: "C", ability: "คู่แข่งวางการ์ดจากกองเลเวล A ใต้กอง" },
  { key: "sci_fi_geek", name: "เนิร์ดไซไฟ", power: 6, set: "Lab", tier: "C", ability: "เมื่อถูกเลือก: ค้นหากองการ์ด" },
  { key: "slime", name: "สไลม์", power: 7, set: "Haunted", tier: "C", ability: "คอมโบ 2x" }
];

export const ROBOT_SOLO_POOL = [
  { key: "alpha", name: "อัลฟา", power: 1, set: "Robot", tier: "R", ability: "การ์ดบอท/โซโล" },
  { key: "virtual_ghost", name: "ผีดิจิทัล", power: 1, set: "Robot", tier: "R", ability: "คู่แข่งวางการ์ดบนสุดลงกองทิ้ง" },
  { key: "cyborg_friend", name: "เพื่อนไซบอร์ก", power: 1, set: "Robot", tier: "R", ability: "-1 ต่อไซบอร์กบนม้านั่งบอท" },
  { key: "beta", name: "เบตา", power: 2, set: "Robot", tier: "R", ability: "การ์ดบอท/โซโล" },
  { key: "mechanic", name: "ช่างกล", power: 3, set: "Robot", tier: "R", ability: "-1 ต่อการ์ดเลเวล B บนม้านั่งคู่แข่ง" },
  { key: "good_bot", name: "บอทแสนดี", power: 3, set: "Robot", tier: "R", ability: "การ์ดบอท/โซโล" },
  { key: "robo_knight", name: "อัศวินหุ่นยนต์", power: 3, set: "Robot", tier: "R", ability: "ช่วงโจมตี: +1 ต่อถ้วยของบอท" },
  { key: "champ_bot", name: "แชมป์หุ่นยนต์", power: 4, set: "Robot", tier: "R", ability: "การ์ดบอท/โซโล" },
  { key: "drone", name: "โดรน", power: 4, set: "Robot", tier: "R", ability: "บอทวาง 1 การ์ดจากม้านั่งลงกองทิ้ง" },
  { key: "necromech", name: "เนโครเมค", power: 5, set: "Robot", tier: "R", ability: "คู่แข่งวางการ์ดจากม้านั่งบนกอง" },
  { key: "cyborg", name: "ไซบอร์ก", power: 0, set: "Robot", tier: "R", ability: "พลังฐานเท่ากับรอบปัจจุบัน" },
  { key: "chatbot", name: "แชทบอท", power: 5, set: "Solo", tier: "SOLO", ability: "เมื่อเสียธง: คู่แข่งรับ 1 ถ้วย" },
  { key: "robogram", name: "โรโบแกรม", power: 2, set: "Solo", tier: "SOLO", ability: "บอทวางการ์ดจากกองเลเวล A ใต้กอง" },
  { key: "autocorrect", name: "ออโต้คอร์เรกต์", power: 7, set: "Solo", tier: "SOLO", ability: "-1 ต่อเซตต่างกันบนม้านั่งคู่แข่ง" }
];

export const DRAFT_POOL = [
  ...DRAFT_POOL_A,
  ...DRAFT_POOL_B,
  ...DRAFT_POOL_C
];

export function getDraftTierForRound(round, mapCard) {
  const schedule = Array.isArray(mapCard?.roundTiers)
    ? mapCard.roundTiers
    : ["A", "A", "B", "B", "B", "C", "C"];
  const idx = Math.max(0, Math.min(schedule.length - 1, (round || 1) - 1));
  return schedule[idx];
}

export function getDraftPoolForRound(round, mapCard) {
  const tier = getDraftTierForRound(round, mapCard);
  if (tier === "A") return DRAFT_POOL_A;
  if (tier === "B") return DRAFT_POOL_B;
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
