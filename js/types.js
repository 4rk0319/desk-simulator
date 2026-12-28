// 家具タイプ定義。新しい家具はここに1エントリ足し、builders.js に描画関数を足す。
export const TYPES = {
  pcdesk:   { name: "PCデスク", w: 1800, d: 800, h: 720, color: 0xbcd3f7 },
  handdesk: { name: "手書きデスク", w: 1800, d: 800, h: 720, color: 0xcdeac0 },
  chair:    { name: "作業椅子", w: 650, d: 650, h: 1050, color: 0xf7e3bc },
  relax:    { name: "リラックスチェア", w: 850, d: 900, h: 850, color: 0xf7c8bc },
  speaker:  { name: "スピーカー", w: 300, d: 350, h: 1100, color: 0x8f7fc7 },
  shelf:    { name: "壁面収納", w: 1800, d: 350, h: 2000, color: 0xe3e3e3 },
  drawer:   { name: "引き出し収納", w: 600, d: 600, h: 700, color: 0xe8dcc8 },
  rug:      { name: "ラグ", w: 2000, d: 1400, h: 15, color: 0xf2e6ef, floor: true },
  carpet:   { name: "カーペット", w: 2400, d: 2000, h: 12, color: 0xe6f0f2, floor: true },
  table:    { name: "サイドテーブル", w: 450, d: 450, h: 550, color: 0xefe3c8 },
  monitor:  { name: "モニター", w: 720, d: 60, h: 450, color: 0x33404f, deskTop: true },
  custom:   { name: "家具", w: 800, d: 600, h: 800, color: 0xdddddd }
};

export function typeOf(item) {
  return TYPES[item.type] || TYPES.custom;
}
