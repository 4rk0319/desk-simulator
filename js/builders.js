// 家具ごとの3Dモデル生成。
// 拡張方法: registerBuilder("type", fn) で登録するだけ。fn(item, helpers) が Group を返す。
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { typeOf } from "./types.js?v=1798432561";
import { materials, BOOK_COLORS } from "./materials.js?v=1798432561";

const registry = new Map();
export function registerBuilder(type, fn) { registry.set(type, fn); }
export function hasBuilder(type) { return registry.has(type); }

function helpers() {
  const M = materials();
  const mesh = (geo, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  };
  return {
    M,
    box: (w, h, d, material, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), material, x, y, z),
    rounded: (w, h, d, r, material, x, y, z) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), material, x, y, z),
    cyl: (rTop, rBottom, h, material, x, y, z, seg = 24) =>
      mesh(new THREE.CylinderGeometry(rTop, rBottom, h, seg), material, x, y, z)
  };
}

function buildDesk(it, H) {
  const { M, box, rounded, cyl } = H;
  const g = new THREE.Group();
  g.add(rounded(it.w, 38, it.d, 8, M.woodTop, 0, it.h - 19, 0));
  for (const sx of [-1, 1]) {
    // 昇降脚（2段）＋足
    g.add(box(64, it.h * 0.55, 64, M.metalLight, sx * (it.w / 2 - 110), it.h * 0.28, 0));
    g.add(box(54, it.h * 0.5, 54, M.metalDark, sx * (it.w / 2 - 110), it.h * 0.72, 0));
    g.add(rounded(90, 34, it.d * 0.72, 10, M.metalDark, sx * (it.w / 2 - 110), 17, 0));
  }
  g.add(box(it.w * 0.7, 46, 90, M.metalDark, 0, it.h - 95, it.d / 2 - 110)); // ケーブルトレイ
  if (it.type === "pcdesk") {
    // キーボード＋マウス＋マグ
    g.add(rounded(450, 22, 150, 8, M.plasticWhite, -60, it.h + 11, 190));
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 13; c++)
        g.add(box(27, 8, 24, M.plasticBlack, -252 + c * 32, it.h + 24, 142 + r * 32));
    const mouse = H.rounded(62, 34, 100, 16, M.plasticBlack, 300, it.h + 17, 190);
    g.add(mouse);
    g.add(cyl(42, 36, 95, M.plasticWhite, 520, it.h + 48, 90));
    g.add(cyl(38, 38, 6, new THREE.MeshStandardMaterial({ color: 0x4a3220, roughness: 0.3 }), 520, it.h + 92, 90));
  } else {
    // 製図台＋紙＋ペン立て
    const board = rounded(950, 24, 680, 6, M.whiteBoard, -80, it.h + 105, 20);
    board.rotation.x = -0.3; g.add(board);
    const paper = box(594, 4, 420, M.paper, -80, it.h + 122, 8);
    paper.rotation.x = -0.3; g.add(paper);
    g.add(cyl(46, 40, 110, M.metalDark, 620, it.h + 55, -180));
    for (let i = 0; i < 4; i++) {
      const pen = cyl(5, 5, 150, new THREE.MeshStandardMaterial({ color: BOOK_COLORS[i], roughness: 0.5 }),
        605 + i * 11, it.h + 120, -180 + (i % 2) * 12, 8);
      pen.rotation.z = (i - 1.5) * 0.09;
      g.add(pen);
    }
    g.add(rounded(300, 28, 220, 6, new THREE.MeshStandardMaterial({ color: 0x7a4a3a, roughness: 0.7 }), 560, it.h + 14, 170));
  }
  return g;
}

function buildChair(it, H) {
  const { M, box, rounded, cyl } = H;
  const g = new THREE.Group();
  g.add(rounded(it.w * 0.76, 85, it.d * 0.7, 32, M.fabricChair, 0, 478, -10));
  const back = rounded(it.w * 0.7, 640, 78, 34, M.fabricChair, 0, 855, it.d * 0.34);
  back.rotation.x = 0.1; g.add(back);
  g.add(rounded(250, 110, 60, 26, M.fabricChair, 0, 1230, it.d * 0.4));
  for (const sx of [-1, 1]) {
    g.add(box(38, 190, 38, M.metalDark, sx * it.w * 0.42, 565, 30));
    g.add(rounded(85, 34, 300, 14, M.plasticBlack, sx * it.w * 0.42, 672, 10));
  }
  g.add(cyl(34, 34, 400, M.metalLight, 0, 235, 0));
  for (let i = 0; i < 5; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = i * Math.PI * 2 / 5;
    const leg = rounded(330, 34, 58, 12, M.metalDark, 158, 52, 0);
    leg.rotation.z = -0.08;
    holder.add(leg);
    const caster = H.cyl(30, 30, 26, M.plasticBlack, 305, 30, 0);
    caster.rotation.x = Math.PI / 2;
    holder.add(caster);
    g.add(holder);
  }
  return g;
}

function buildRelax(it, H) {
  const { M, rounded, cyl } = H;
  const g = new THREE.Group();
  g.add(rounded(it.w * 0.94, 200, it.d * 0.68, 46, M.leatherRelax, 0, 350, 70));
  g.add(rounded(it.w * 0.72, 130, it.d * 0.58, 42, M.cushion, 0, 492, 40));
  const back = rounded(it.w * 0.9, 760, 170, 54, M.leatherRelax, 0, 720, it.d * 0.38);
  back.rotation.x = 0.2; g.add(back);
  const head = rounded(it.w * 0.58, 230, 130, 46, M.cushion, 0, 1040, it.d * 0.46);
  head.rotation.x = 0.2; g.add(head);
  for (const sx of [-1, 1]) {
    const arm = rounded(130, 250, it.d * 0.66, 44, M.leatherRelax, sx * (it.w / 2 - 65), 545, 50);
    arm.rotation.x = -0.05; g.add(arm);
    g.add(cyl(26, 32, 250, M.metalDark, sx * it.w * 0.36, 125, it.d * 0.24));
    g.add(cyl(26, 32, 250, M.metalDark, sx * it.w * 0.36, 125, -it.d * 0.24));
  }
  // オットマン
  g.add(rounded(it.w * 0.76, 170, 440, 44, M.leatherRelax, 0, 300, -it.d * 0.78));
  g.add(rounded(it.w * 0.66, 90, 380, 36, M.cushion, 0, 420, -it.d * 0.78));
  for (const sx of [-1, 1]) g.add(cyl(24, 30, 215, M.metalDark, sx * it.w * 0.3, 108, -it.d * 0.78));
  return g;
}

function buildSpeaker(it, H) {
  const { M, box, rounded, cyl } = H;
  const g = new THREE.Group();
  g.add(cyl(24, 24, 920, M.metalDark, 0, 460, 0));
  g.add(rounded(330, 30, 330, 8, M.metalDark, 0, 15, 0));
  g.add(rounded(it.w, 440, it.d, 18, M.speakerBody, 0, 1170, 0));
  const woofer = cyl(102, 78, 34, M.cone, 0, 1105, -it.d / 2 - 4, 40);
  woofer.rotation.x = Math.PI / 2; g.add(woofer);
  const dust = new THREE.Mesh(new THREE.SphereGeometry(42, 24, 16), M.plasticBlack);
  dust.scale.z = 0.45; dust.position.set(0, 1105, -it.d / 2 - 22);
  dust.castShadow = true; g.add(dust);
  const tweeter = cyl(40, 30, 26, M.cone, 0, 1312, -it.d / 2 - 4, 32);
  tweeter.rotation.x = Math.PI / 2; g.add(tweeter);
  const led = box(46, 7, 4, new THREE.MeshStandardMaterial({ color: 0x223322, emissive: 0x3aff7a, emissiveIntensity: 1.6 }),
    0, 955, -it.d / 2 - 2);
  g.add(led);
  return g;
}

function buildMonitor(it, H) {
  const { M, box, rounded } = H;
  const baseY = it.lift ?? 720;
  const g = new THREE.Group();
  g.add(rounded(it.w + 26, it.h + 26, 42, 8, M.plasticBlack, 0, baseY + it.h / 2 + 100, 0));
  const screen = box(it.w, it.h, 6, M.screen, 0, baseY + it.h / 2 + 100, 24);
  screen.castShadow = false;
  g.add(screen);
  g.add(box(66, 210, 52, M.metalDark, 0, baseY + 105, -34));
  g.add(rounded(300, 24, 230, 8, M.metalDark, 0, baseY + 12, 0));
  return g;
}

function buildFloor(it, H) {
  const g = new THREE.Group();
  const m = H.rounded(it.w, it.h, it.d, 6, it.type === "rug" ? H.M.rug : H.M.carpet, 0, it.h / 2, 0);
  m.castShadow = false;
  g.add(m);
  return g;
}

function buildShelf(it, H) {
  const { M, box } = H;
  const g = new THREE.Group();
  const side = 34;
  for (const sx of [-1, 1]) g.add(box(side, it.h, it.d, M.shelfWood, sx * (it.w / 2 - side / 2), it.h / 2, 0));
  g.add(box(it.w, side, it.d, M.shelfWood, 0, it.h - side / 2, 0));
  g.add(box(it.w, side, it.d, M.shelfWood, 0, side / 2, 0));
  g.add(box(it.w - side * 2, it.h - side * 2, 18, M.whiteBoard, 0, it.h / 2, it.d / 2 - 12));
  const rows = 5;
  for (let r = 1; r < rows; r++) {
    const y = r * it.h / rows;
    g.add(box(it.w - side * 2, 26, it.d - 24, M.shelfWood, 0, y, 0));
  }
  // 本（疑似乱数で安定配置）
  let seed = 42;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let r = 0; r < rows; r++) {
    const baseY = r === 0 ? side : r * it.h / rows + 13;
    let x = -it.w / 2 + side + 30;
    while (x < it.w / 2 - side - 90) {
      if (rand() < 0.14) { x += 90 + rand() * 130; continue; }
      const bw = 26 + rand() * 34, bh = 210 + rand() * 110;
      const book = box(bw, bh, 190 + rand() * 60,
        new THREE.MeshStandardMaterial({ color: BOOK_COLORS[Math.floor(rand() * BOOK_COLORS.length)], roughness: 0.8 }),
        x + bw / 2, baseY + bh / 2, -20);
      if (rand() < 0.08) book.rotation.z = 0.1;
      g.add(book);
      x += bw + 3;
    }
  }
  return g;
}

function buildDrawer(it, H) {
  const { M, box, rounded } = H;
  const g = new THREE.Group();
  g.add(rounded(it.w, it.h, it.d, 10, M.shelfWood, 0, it.h / 2, 0));
  const rows = 3;
  for (let r = 0; r < rows; r++) {
    const y = it.h * (r + 0.5) / rows;
    g.add(box(it.w - 56, it.h / rows - 34, 14, M.whiteBoard, 0, y, -it.d / 2 - 4));
    g.add(H.cyl(9, 9, 150, M.metalLight, 0, y, -it.d / 2 - 26)).children;
    const handle = g.children[g.children.length - 1];
    handle.rotation.z = Math.PI / 2;
  }
  return g;
}

function buildTable(it, H) {
  const { M, rounded, cyl } = H;
  const g = new THREE.Group();
  g.add(cyl(it.w / 2, it.w / 2, 34, M.woodTop, 0, it.h - 17, 0, 40));
  g.add(cyl(26, 26, it.h - 60, M.metalDark, 0, (it.h - 34) / 2, 0));
  g.add(cyl(190, 210, 28, M.metalDark, 0, 14, 0, 40));
  // 読みかけの本
  const book = rounded(210, 34, 300, 6,
    new THREE.MeshStandardMaterial({ color: 0x445566, roughness: 0.75 }), 30, it.h + 17, 10);
  book.rotation.y = 0.4;
  g.add(book);
  return g;
}

function buildBox(it, H) {
  const g = new THREE.Group();
  g.add(H.rounded(it.w, it.h, it.d, 10,
    new THREE.MeshStandardMaterial({ color: typeOf(it).color, roughness: 0.8 }), 0, it.h / 2, 0));
  return g;
}

registerBuilder("pcdesk", buildDesk);
registerBuilder("handdesk", buildDesk);
registerBuilder("chair", buildChair);
registerBuilder("relax", buildRelax);
registerBuilder("speaker", buildSpeaker);
registerBuilder("monitor", buildMonitor);
registerBuilder("rug", buildFloor);
registerBuilder("carpet", buildFloor);
registerBuilder("shelf", buildShelf);
registerBuilder("drawer", buildDrawer);
registerBuilder("table", buildTable);


function buildDeskLamp(it, H) {
  const { M, box, cyl } = H;
  const g = new THREE.Group();
  const baseY = 720;
  g.add(cyl(24, 30, 420, M.plasticBlack, -it.w / 2 + 40, baseY + 210, 0));
  const arm = cyl(16, 16, 620, M.plasticBlack, -it.w / 2 + 300, baseY + 470, 0);
  arm.rotation.z = Math.PI / 2 - 0.18;
  g.add(arm);
  const bar = H.rounded(it.w, 34, 110, 10, M.plasticBlack, 60, baseY + 520, 0);
  bar.rotation.z = -0.06;
  g.add(bar);
  const glow = box(it.w - 90, 8, 64,
    new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0xffe9bb, emissiveIntensity: 1.8 }),
    60, baseY + 500, 0);
  glow.castShadow = false;
  g.add(glow);
  return g;
}
function buildMic(it, H) {
  const { M, cyl } = H;
  const g = new THREE.Group();
  const baseY = 720;
  const boom = cyl(15, 15, 780, M.plasticBlack, -260, baseY + 330, 120);
  boom.rotation.z = Math.PI / 2 - 0.35;
  boom.rotation.y = 0.4;
  g.add(boom);
  g.add(cyl(20, 26, 520, M.plasticBlack, -560, baseY + 180, 260));
  const body = cyl(62, 62, 230, M.plasticBlack, 0, baseY + 300, 0, 32);
  body.rotation.z = 0.5;
  g.add(body);
  const grille = new THREE.Mesh(new THREE.SphereGeometry(64, 24, 16),
    new THREE.MeshStandardMaterial({ color: 0x2c2c30, roughness: 0.9 }));
  grille.scale.y = 1.25;
  grille.position.set(58, baseY + 405, 0);
  grille.castShadow = true;
  g.add(grille);
  return g;
}
function buildTablet(it, H) {
  const g = new THREE.Group();
  const tab = H.rounded(it.w, it.h, 18, 8, H.M.plasticBlack, 0, 720 + it.h / 2, 0);
  tab.rotation.x = -0.22;
  g.add(tab);
  return g;
}
function buildSideTable(it, H) {
  const { M, box } = H;
  const g = new THREE.Group();
  g.add(H.rounded(it.w, 36, it.d, 8, M.woodTop, 0, it.h - 18, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1])
    g.add(box(44, it.h - 36, 44, M.metalDark, sx * (it.w / 2 - 50), (it.h - 36) / 2, sz * (it.d / 2 - 50)));
  return g;
}
function buildStool(it, H) {
  const { M, cyl } = H;
  const g = new THREE.Group();
  g.add(cyl(it.w / 2, it.w / 2, 44, M.plasticBlack, 0, it.h - 22, 0, 36));
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4;
    const leg = cyl(14, 14, it.h - 40, M.metalDark, Math.cos(a) * 120, (it.h - 40) / 2, Math.sin(a) * 120);
    leg.rotation.z = Math.cos(a) * 0.18;
    leg.rotation.x = -Math.sin(a) * 0.18;
    g.add(leg);
  }
  return g;
}
function buildCurtain(it, H) {
  const g = new THREE.Group();
  const geo = new THREE.PlaneGeometry(it.w, it.h, 72, 1);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    pos.setZ(i, Math.sin(pos.getX(i) / it.w * Math.PI * 18) * 42);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: 0xe9e0cd, roughness: 1, side: THREE.DoubleSide }));
  m.position.y = it.h / 2;
  m.receiveShadow = true;
  g.add(m);
  g.add(H.cyl(14, 14, it.w + 160, H.M.metalLight, 0, it.h + 40, 0)).children;
  const rod = g.children[g.children.length - 1];
  rod.rotation.z = Math.PI / 2;
  return g;
}
function buildAc(it, H) {
  const g = new THREE.Group();
  g.add(H.rounded(it.w, it.h, it.d, 26, H.M.plasticWhite, 0, 2150, 0));
  g.add(H.box(it.w - 90, 60, 14, H.M.plasticBlack, 0, 2045, -it.d / 2 - 2));
  return g;
}
registerBuilder("desklamp", buildDeskLamp);
registerBuilder("mic", buildMic);
registerBuilder("tablet", buildTablet);
registerBuilder("sidetable", buildSideTable);
registerBuilder("stool", buildStool);
registerBuilder("curtain", buildCurtain);
registerBuilder("ac", buildAc);

export function buildItem(it, selected) {
  const t = typeOf(it);
  const g = (registry.get(it.type) || buildBox)(it, helpers());
  const outlineH = Math.max(it.h, 60) + 30;
  const outline = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(it.w + 30, outlineH, it.d + 30)),
    new THREE.LineBasicMaterial({ color: 0xc0392b })
  );
  outline.position.y = outlineH / 2 + (t.deskTop ? 720 : 0);
  outline.visible = selected;
  outline.name = "__outline";
  g.add(outline);
  if (selected) {
    const fp = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(it.w, it.d)),
      new THREE.LineBasicMaterial({ color: 0x2266cc })
    );
    fp.rotation.x = -Math.PI / 2;
    fp.position.y = 6;
    fp.name = "__outline";
    g.add(fp);
  }
  g.position.set(it.x, 0, it.y);
  g.rotation.y = -it.angle * Math.PI / 180;
  g.traverse(o => { o.userData.itemId = it.id; });
  return g;
}
