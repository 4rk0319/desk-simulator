// 家具ごとの3Dモデル生成。タイプを増やすときは BUILDERS に1関数足す。
import * as THREE from "three";
import { typeOf } from "./types.js";

function mat(color) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05 });
}
function box(w, h, d, color, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

function buildDesk(it) {
  const g = new THREE.Group();
  g.add(box(it.w, 40, it.d, 0xf3ead9, 0, it.h - 20, 0));
  for (const sx of [-1, 1]) {
    g.add(box(70, it.h - 40, 70, 0x888888, sx * (it.w / 2 - 80), (it.h - 40) / 2, -it.d / 2 + 80));
    g.add(box(70, it.h - 40, 70, 0x888888, sx * (it.w / 2 - 80), (it.h - 40) / 2, it.d / 2 - 80));
  }
  if (it.type === "handdesk") {
    const board = box(900, 25, 650, 0xffffff, 0, it.h + 90, 0);
    board.rotation.x = -0.32;
    g.add(board);
  }
  return g;
}

function buildChair(it) {
  const t = typeOf(it);
  const g = new THREE.Group();
  g.add(box(it.w * 0.78, 70, it.d * 0.72, t.color, 0, 470, 0));
  g.add(box(it.w * 0.74, 620, 70, t.color, 0, 820, it.d * 0.36));
  const post = new THREE.Mesh(new THREE.CylinderGeometry(35, 35, 430, 16), mat(0x666666));
  post.position.y = 215; post.castShadow = true; g.add(post);
  for (let i = 0; i < 5; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = i * Math.PI * 2 / 5;
    holder.add(box(320, 35, 55, 0x666666, 150, 30, 0));
    g.add(holder);
  }
  return g;
}

function buildRelax(it) {
  const t = typeOf(it);
  const g = new THREE.Group();
  g.add(box(it.w, 180, it.d * 0.72, t.color, 0, 330, 60));
  const back = box(it.w, 720, 150, t.color, 0, 680, it.d * 0.4);
  back.rotation.x = 0.18; g.add(back);
  for (const sx of [-1, 1]) g.add(box(110, 220, it.d * 0.7, t.color, sx * (it.w / 2 - 55), 520, 40));
  g.add(box(it.w * 0.8, 140, 420, t.color, 0, 220, -it.d * 0.72));
  return g;
}

function buildSpeaker(it) {
  const g = new THREE.Group();
  g.add(box(46, 950, 46, 0x444444, 0, 475, 0));
  g.add(box(320, 30, 320, 0x444444, 0, 15, 0));
  g.add(box(it.w, 420, it.d, 0x2e2e34, 0, 1160, 0));
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(95, 95, 24, 32), mat(0xd8d8d8));
  cone.rotation.x = Math.PI / 2;
  cone.position.set(0, 1120, -it.d / 2 - 6);
  g.add(cone);
  const tweeter = new THREE.Mesh(new THREE.CylinderGeometry(38, 38, 24, 24), mat(0xaaaaaa));
  tweeter.rotation.x = Math.PI / 2;
  tweeter.position.set(0, 1300, -it.d / 2 - 6);
  g.add(tweeter);
  return g;
}

function buildMonitor(it) {
  const baseY = 720;
  const g = new THREE.Group();
  g.add(box(it.w, it.h, 45, 0x1c2733, 0, baseY + it.h / 2 + 90, 0));
  g.add(box(70, 180, 60, 0x555555, 0, baseY + 90, 30));
  g.add(box(280, 25, 220, 0x555555, 0, baseY + 12, 30));
  return g;
}

function buildFloor(it) {
  const g = new THREE.Group();
  const m = box(it.w, it.h, it.d, typeOf(it).color, 0, it.h / 2, 0);
  m.castShadow = false;
  g.add(m);
  return g;
}

function buildShelf(it) {
  const g = new THREE.Group();
  g.add(box(it.w, it.h, it.d, typeOf(it).color, 0, it.h / 2, 0));
  for (let i = 1; i < 5; i++) g.add(box(it.w - 40, 28, it.d - 30, 0xcbbfa8, 0, i * it.h / 5, 0));
  return g;
}

function buildBox(it) {
  const g = new THREE.Group();
  g.add(box(it.w, it.h, it.d, typeOf(it).color, 0, it.h / 2, 0));
  return g;
}

const BUILDERS = {
  pcdesk: buildDesk,
  handdesk: buildDesk,
  chair: buildChair,
  relax: buildRelax,
  speaker: buildSpeaker,
  monitor: buildMonitor,
  rug: buildFloor,
  carpet: buildFloor,
  shelf: buildShelf
};

export function buildItem(it, selected) {
  const t = typeOf(it);
  const g = (BUILDERS[it.type] || buildBox)(it);
  const outlineH = Math.max(it.h, 60) + 30;
  const outline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(it.w + 30, outlineH, it.d + 30)),
    new THREE.LineBasicMaterial({ color: 0xc0392b })
  );
  outline.position.y = outlineH / 2 + (t.deskTop ? 720 : 0);
  outline.visible = selected;
  outline.name = "__outline";
  g.add(outline);
  g.position.set(it.x, 0, it.y);
  g.rotation.y = -it.angle * Math.PI / 180;
  g.traverse(o => { o.userData.itemId = it.id; });
  return g;
}
