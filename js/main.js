// エントリポイント：UI配線と操作
import * as THREE from "three";
import { TYPES } from "./types.js?v=1798432561";
import { CATALOG } from "./catalog.js?v=1798432561";
import { makeItem, preset, currentPreset, loadState, saveState } from "./state.js?v=1798432561";
import { createScene, LIGHTING } from "./scene.js?v=1798432561";

let state = loadState() || currentPreset();
let selectedId = null;
const view = createScene(document.getElementById("scene"));

const $ = id => document.getElementById(id);
const selected = () => state.items.find(i => i.id === selectedId) || null;
let lightingMode = "day";
function refresh() {
  view.rebuild(state, selectedId);
  view.setLighting(state, lightingMode);
  updatePanel();
}
const history = { past: [], future: [] };
function commit() {
  history.past.push(JSON.stringify(state));
  if (history.past.length > 80) history.past.shift();
  history.future = [];
  saveState(state); refresh();
}
function restore(json) {
  state = JSON.parse(json);
  selectedId = null; syncRoom(); saveState(state); refresh();
}

// 追加メニューはタイプ定義から自動生成
for (const [key, t] of Object.entries(TYPES)) {
  const opt = document.createElement("option");
  opt.value = key;
  opt.textContent = t.floor || t.deskTop ? t.name : `${t.name} ${t.w}×${t.d}`;
  $("addType").appendChild(opt);
}

function setVal(id, v) {
  const el = $(id);
  if (document.activeElement !== el) el.value = v;
}
function updatePanel() {
  const it = selected();
  $("selInfo").textContent = it
    ? `${it.name}（中心 ${Math.round(it.x)}, ${Math.round(it.y)}mm）`
    : "家具をクリックして選択。ドラッグで移動。";
  if (it) {
    setVal("selName", it.name); setVal("selW", it.w); setVal("selD", it.d);
    setVal("selH", it.h); setVal("selA", it.angle);
  }
  const relax = state.items.find(i => i.type === "relax");
  const speakers = state.items.filter(i => i.type === "speaker");
  if (relax && speakers.length) {
    const dists = speakers.map(sp => Math.round(Math.hypot(sp.x - relax.x, sp.y - relax.y)));
    let txt = "チェア→スピーカー距離: " + dists.join("mm / ") + "mm";
    if (dists.length >= 2) txt += `（差 ${Math.abs(dists[0] - dists[1])}mm）`;
    $("metrics").textContent = txt;
  } else $("metrics").textContent = "";
  const solids = state.items.filter(i => !TYPES[i.type]?.floor && !TYPES[i.type]?.deskTop);
  const overlaps = [];
  for (let a = 0; a < solids.length; a++)
    for (let b = a + 1; b < solids.length; b++) {
      const A = solids[a], B = solids[b];
      if (Math.abs(A.x - B.x) < (A.w + B.w) / 2 - 40 && Math.abs(A.y - B.y) < (A.d + B.d) / 2 - 40)
        overlaps.push(`${A.name}×${B.name}`);
    }
  if (overlaps.length) $("metrics").textContent += " / 重なり: " + overlaps.join(", ");
  if (it) {
    const left = Math.round(it.x - it.w / 2), right = Math.round(state.roomW - it.x - it.w / 2);
    const top = Math.round(it.y - it.d / 2), bottom = Math.round(state.roomD - it.y - it.d / 2);
    $("metrics").textContent += ` / 壁まで 左${left} 右${right} 奥${top} 手前${bottom}mm`;
  }
}

// ドラッグ移動（床面レイキャスト）
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let drag = null;
function setPointer(e) {
  pointer.x = (e.clientX / innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, view.camera);
}
function pointerMm(e) {
  setPointer(e);
  const hit = new THREE.Vector3();
  return raycaster.ray.intersectPlane(floorPlane, hit) ? hit : null;
}
view.renderer.domElement.addEventListener("pointerdown", e => {
  if (e.button !== 0) return;
  setPointer(e);
  const hit = raycaster.intersectObjects(view.itemGroup.children, true)
    .find(h => h.object.name !== "__outline");
  selectedId = hit ? hit.object.userData.itemId : null;
  if (hit) {
    const p = pointerMm(e);
    const it = selected();
    if (p && it) {
      drag = { id: it.id, dx: it.x - p.x, dy: it.y - p.z };
      view.controls.enabled = false;
      view.renderer.domElement.setPointerCapture(e.pointerId);
      view.renderer.domElement.style.cursor = "grabbing";
    }
  }
  refresh();
});
view.renderer.domElement.addEventListener("pointermove", e => {
  if (!drag) return;
  const p = pointerMm(e);
  const it = state.items.find(i => i.id === drag.id);
  if (!p || !it) return;
  const grid = $("snap").checked ? 50 : 10;
  it.x = Math.min(state.roomW, Math.max(0, Math.round((p.x + drag.dx) / grid) * grid));
  it.y = Math.min(state.roomD, Math.max(0, Math.round((p.z + drag.dy) / grid) * grid));
  const g = view.meshes.get(it.id);
  if (g) g.position.set(it.x, 0, it.y);
  updatePanel();
});
addEventListener("pointerup", () => {
  if (drag) {
    drag = null;
    view.controls.enabled = true;
    view.renderer.domElement.style.cursor = "";
    commit();
  }
});
addEventListener("pointercancel", () => { drag = null; view.controls.enabled = true; });

document.addEventListener("keydown", e => {
  const it = selected();
  if (!it || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); undo(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); redo(); return; }
  const step = e.shiftKey ? 100 : 10;
  if (e.key === "r" || e.key === "R") it.angle = (it.angle + (e.shiftKey ? -15 : 15)) % 360;
  else if (e.key === "Delete" || e.key === "Backspace") {
    state.items = state.items.filter(i => i.id !== it.id); selectedId = null;
  }
  else if (e.key === "ArrowLeft") it.x -= step;
  else if (e.key === "ArrowRight") it.x += step;
  else if (e.key === "ArrowUp") it.y -= step;
  else if (e.key === "ArrowDown") it.y += step;
  else return;
  e.preventDefault(); commit();
});

// ツールバー
function bindRoom(id, key) {
  const el = $(id);
  el.value = state[key];
  el.addEventListener("change", () => {
    state[key] = Math.max(1000, +el.value || state[key]);
    commit();
  });
}
bindRoom("roomW", "roomW"); bindRoom("roomD", "roomD");
function syncRoom() { $("roomW").value = state.roomW; $("roomD").value = state.roomD; }
$("presetCurrent").onclick = () => { state = currentPreset(); selectedId = null; syncRoom(); commit(); view.setView(state, "iso"); };
$("aimBtn").onclick = () => {
  const target = state.items.find(i => i.type === "relax") || state.items.find(i => i.type === "chair");
  if (!target) return;
  for (const sp of state.items.filter(i => i.type === "speaker")) {
    const dx = target.x - sp.x, dy = target.y - sp.y;
    sp.angle = Math.round(-Math.atan2(-dx, -dy) * 180 / Math.PI);
  }
  commit();
};
$("presetFront").onclick = () => { state = preset("front"); selectedId = null; syncRoom(); commit(); };
$("presetInvert").onclick = () => { state = preset("invert"); selectedId = null; syncRoom(); commit(); };
$("addBtn").onclick = () => {
  const it = makeItem($("addType").value, state.roomW / 2, state.roomD / 2, 0);
  state.items.push(it); selectedId = it.id; commit();
};
for (const p of CATALOG) {
  const opt = document.createElement("option");
  opt.value = p.id;
  opt.textContent = `${p.name}（${p.w}×${p.d}×${p.h}）`;
  $("catalog").appendChild(opt);
}
$("addProductBtn").onclick = () => {
  const p = CATALOG.find(c => c.id === $("catalog").value);
  if (!p) return;
  const it = makeItem(p.type, state.roomW / 2, state.roomD / 2, 0);
  Object.assign(it, { name: p.name, w: p.w, d: p.d, h: p.h, productId: p.id });
  state.items.push(it); selectedId = it.id; commit();
};
$("viewTop").onclick = () => view.setView(state, "top");
$("viewIso").onclick = () => view.setView(state, "iso");
$("viewChair").onclick = () => view.setView(state, "chair");
$("viewDesk").onclick = () => view.setView(state, "desk");
for (const [key, p] of Object.entries(LIGHTING)) {
  const opt = document.createElement("option");
  opt.value = key; opt.textContent = "照明: " + p.label;
  $("lighting").appendChild(opt);
}
$("lighting").addEventListener("change", e => { lightingMode = e.target.value; refresh(); });
function undo() {
  if (history.past.length < 2) return;
  history.future.push(history.past.pop());
  restore(history.past[history.past.length - 1]);
}
function redo() {
  if (!history.future.length) return;
  const next = history.future.pop();
  history.past.push(next);
  restore(next);
}
$("undoBtn").onclick = undo;
$("redoBtn").onclick = redo;

// 選択パネル
function rotateSel(d) { const it = selected(); if (it) { it.angle = (it.angle + d) % 360; commit(); } }
$("rotL").onclick = () => rotateSel(-15);
$("rotR").onclick = () => rotateSel(15);
$("dupBtn").onclick = () => {
  const it = selected(); if (!it) return;
  const copy = { ...it, id: Math.random().toString(36).slice(2, 9), x: it.x + 200, y: it.y + 200 };
  state.items.push(copy); selectedId = copy.id; commit();
};
$("delBtn").onclick = () => {
  const it = selected(); if (!it) return;
  state.items = state.items.filter(i => i.id !== it.id); selectedId = null; commit();
};
for (const [id, key, num] of [["selName", "name", false], ["selW", "w", true], ["selD", "d", true], ["selH", "h", true], ["selA", "angle", true]]) {
  $(id).addEventListener("change", e => {
    const it = selected(); if (!it) return;
    it[key] = num ? (+e.target.value || it[key]) : e.target.value;
    commit();
  });
}

// JSON入出力
$("exportBtn").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
  a.download = "desk-layout-3d.json"; a.click(); URL.revokeObjectURL(a.href);
};
$("pngBtn").onclick = () => {
  view.renderer.render(view.scene, view.camera);
  const a = document.createElement("a");
  a.href = view.renderer.domElement.toDataURL("image/png");
  a.download = "desk-layout-3d.png"; a.click();
};
$("importBtn").onclick = () => $("importFile").click();
$("importFile").addEventListener("change", e => {
  const f = e.target.files[0]; if (!f) return;
  f.text().then(t => { state = JSON.parse(t); selectedId = null; syncRoom(); commit(); });
});

history.past.push(JSON.stringify(state));
refresh();
view.setView(state, "iso");
