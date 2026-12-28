// 状態管理：生成・保存・読み込み・プリセット
import { TYPES } from "./types.js?v=1798432953";

const STORAGE_KEY = "desk-simulator-3d-v1";

export function makeItem(type, x, y, angle = 0) {
  const t = TYPES[type] || TYPES.custom;
  return {
    id: Math.random().toString(36).slice(2, 9),
    type, name: t.name, x, y,
    w: t.w, d: t.d, h: t.h, angle
  };
}

export function preset(kind) {
  const items = [];
  const add = (type, x, y, a) => items.push(makeItem(type, x, y, a || 0));
  add("carpet", 1200, 1800, 0);
  add("pcdesk", 1100, 500, 0);
  add("handdesk", 1100, 3100, 0);
  add("chair", 1100, 1800, 0);
  add("rug", 4100, 1800, 0);
  if (kind === "front") {
    add("relax", 3600, 1800, 90);
    add("speaker", 4950, 450, -135);
    add("speaker", 4950, 3150, -45);
    add("table", 3600, 950, 0);
  } else {
    add("relax", 4650, 1800, -90);
    add("speaker", 2750, 550, 124);
    add("speaker", 2750, 3050, 56);
    add("table", 4650, 950, 0);
  }
  add("monitor", 1100, 260, 0);
  return { roomW: 5200, roomD: 3600, items };
}

export function currentPreset() {
  // 写真（2026-12-28）再現：福知山側デスク。モニター上下2段、Z-80PROが斜めに横切り、
  // 左手前にマイクアーム、右はカーテン、左にサイドテーブル、右手前に丸椅子。
  const items = [];
  const add = (type, x, y, a, patch) => {
    const it = makeItem(type, x, y, a || 0);
    Object.assign(it, patch || {});
    items.push(it);
  };
  add("carpet", 1900, 1900, 0, { w: 3000, d: 2200 });
  add("curtain", 3650, 1500, 90, { w: 3000 });
  add("ac", 3300, 260, 0, {});
  add("pcdesk", 1900, 700, 0, { name: "デスク 1150×750", w: 1150, d: 750 });
  add("monitor", 1900, 430, 0, { name: "下段モニター", w: 560, d: 60, h: 350 });
  add("monitor", 1900, 400, 0, { name: "上段モニター", w: 600, d: 70, h: 380, lift: 1180 });
  add("tablet", 1900, 640, 0, { name: "Fire 7" });
  add("desklamp", 1750, 760, -18, {});
  add("mic", 1250, 980, 25, {});
  add("sidetable", 950, 1050, 0, { name: "左サイドテーブル", w: 520, d: 1100 });
  add("sidetable", 2750, 800, 0, { name: "右サイド棚", w: 380, d: 900, h: 720 });
  add("stool", 3050, 1650, 0, {});
  add("chair", 1900, 1550, 180, { name: "椅子" });
  add("drawer", 2750, 350, 0, { name: "ファイルボックス", w: 340, d: 300, h: 720 });
  return { roomW: 3800, roomD: 3000, items };
}

export function loadState() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (s && s.items) return s;
  } catch { /* 破損時はプリセットへ */ }
  return null;
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
