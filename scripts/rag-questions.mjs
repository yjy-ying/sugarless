// Questions a user might ask the pet.
// gold  = knowledge entries that answer it; facts = what a correct answer must say.
//
// dev: used while building the knowledge list (some tags were added after seeing misses here).
// heldOut: written on 2026-12-09 before any testing and never used to tune tags or prompts.
//          Report these numbers as the honest result.
export const dev = [
  { q: '一天最多可以吃多少糖？', gold: ['N1', 'N2'], facts: [/50/, /25/] },
  { q: '國健署建議添加糖的上限是多少？', gold: ['N2'], facts: [/10\s*%|百分之十|一成/, /50/] },
  { q: '果汁裡的糖也算游離糖嗎？', gold: ['N1'], facts: [/算|包含|屬於/] },
  { q: '珍珠的糖有算在店家標示的糖量裡嗎？', gold: ['N3'], facts: [/包含|有算|算進|含配料|要算/] },
  { q: '一杯全糖大杯手搖飲大概有多少糖？', gold: ['N4', 'N8', 'N3'], facts: [/上限|額度|超過|接近/] },
  { q: '大杯全糖烏龍茶有多少糖？', gold: ['N8'], facts: [/57/] },
  { q: '台灣人多常喝含糖飲料？', gold: ['N8'], facts: [/83(\.6)?\s*%|八成/, /7\s*次|七次/] },
  { q: '喝含糖飲料會變胖嗎？', gold: ['N9'], facts: [/體重/] },
  { q: '糖喝多了會蛀牙嗎？', gold: ['N10'], facts: [/蛀牙/, /10\s*%|百分之十/] },
  { q: '改喝零卡可樂可以幫助減重嗎？', gold: ['N11'], facts: [/WHO|世界衛生組織|世衛/, /不建議|沒有.{0,8}(好處|幫助)|不是.{0,6}捷徑/] },
  { q: '阿斯巴甜這種甜味劑比較健康嗎？', gold: ['N11'], facts: [/WHO|世界衛生組織|世衛/, /不建議|沒有.{0,8}(好處|幫助)/] },
  { q: '把手搖飲換成喝水有用嗎？', gold: ['N12'], facts: [/水/, /熱量|體重/] },
  { q: '降甜度會不會很難喝？', gold: ['N6'], facts: [/適應|習慣|調整/] },
  { q: '減糖要堅持多久才會變成習慣？', gold: ['N13'], facts: [/66/] },
  { q: '漏記一天是不是就前功盡棄了？', gold: ['N13'], facts: [/不會|沒關係|不影響|不會歸零/] },
  { q: '為什麼要記錄自己喝了什麼？', gold: ['N14'], facts: [/記錄|紀錄/, /減重|成果|改變|看見/] },
  { q: '超商瓶裝飲料的糖量要怎麼看？', gold: ['N7'], facts: [/每一?份/, /份數|乘/] },
  { q: '喝含糖飲料跟糖尿病有關係嗎？', gold: ['N5'], facts: [/糖尿病/, /不代表|關聯|風險/] },
  { q: '用遊戲和金幣真的能幫助改變習慣嗎？', gold: ['N16'], facts: [/小|中等|0\.42|變小|減弱/] },
  { q: '為什麼寵物要在我記錄的時候提醒我？', gold: ['N15'], facts: [/當下|即時|時機|對的時間/] },
];

export const heldOut = [
  { q: '喝蜂蜜水算不算吃糖？', gold: ['N1'], facts: [/算|游離糖|包含/] },
  { q: '一天喝兩杯半糖會不會超標？', gold: ['N1', 'N2', 'N4'], facts: [/額度|上限|50|25|超/] },
  { q: '想減肥的話含糖飲料要少喝嗎？', gold: ['N9'], facts: [/體重/] },
  { q: '小孩喝太多含糖飲料牙齒會壞掉嗎？', gold: ['N10'], facts: [/蛀牙/] },
  { q: '甜菊糖可以拿來代替砂糖嗎？', gold: ['N11'], facts: [/WHO|世界衛生組織|世衛/] },
  { q: '不喝手搖飲的話可以喝什麼代替？', gold: ['N12'], facts: [/水|無糖茶/] },
  { q: '少糖喝久了會覺得全糖太甜嗎？', gold: ['N6'], facts: [/甜/, /適應|調整|更甜/] },
  { q: '我已經一個月沒喝全糖了，算養成習慣了嗎？', gold: ['N13'], facts: [/66|兩個多月|兩個月|因人而異|差異/] },
  { q: '每天記錄真的有差嗎？', gold: ['N14'], facts: [/記錄|紀錄/] },
  { q: '瓶裝奶茶標示每份 20 克糖、一瓶 2 份，總共多少？', gold: ['N7'], facts: [/40/] },
  { q: '台灣成年人喝含糖飲料的比例有多高？', gold: ['N8'], facts: [/83/] },
  { q: '常喝飲料會增加得糖尿病的機率嗎？', gold: ['N5'], facts: [/糖尿病/] },
];
