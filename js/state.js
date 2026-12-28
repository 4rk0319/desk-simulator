// 状態管理：生成・保存・読み込み・プリセット
import { TYPES } from "./types.js";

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
    add("relax", 3600, 1800, -90);
    add("speaker", 4950, 450, -50);
    add("speaker", 4950, 3150, 50);
    add("table", 3600, 950, 0);
  } else {
    add("relax", 4650, 1800, 90);
    add("speaker", 2750, 550, 50);
    add("speaker", 2750, 3050, -50);
    add("table", 4650, 950, 0);
  }
  add("monitor", 1100, 260, 0);
  return { roomW: 5200, roomD: 3600, items };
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
