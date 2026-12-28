// 手続き生成テクスチャ（外部画像なしで質感を出す）
import * as THREE from "three";

function canvasTexture(size, draw, repeat = 1) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d"), size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const woodFloorTexture = () => canvasTexture(512, (ctx, s) => {
  const rows = 6, rh = s / rows;
  for (let r = 0; r < rows; r++) {
    const tone = 196 + ((r * 37) % 24) - 12;
    ctx.fillStyle = `rgb(${tone},${tone - 28},${tone - 62})`;
    ctx.fillRect(0, r * rh, s, rh);
    for (let i = 0; i < 46; i++) {
      ctx.strokeStyle = `rgba(120,86,52,${0.05 + Math.random() * 0.1})`;
      ctx.lineWidth = 1 + Math.random() * 1.6;
      ctx.beginPath();
      const y = r * rh + Math.random() * rh;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(s * 0.3, y + (Math.random() - 0.5) * 6, s * 0.7, y + (Math.random() - 0.5) * 6, s, y);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(90,64,40,.55)";
    ctx.fillRect(0, r * rh, s, 2);
    ctx.fillRect(((r * 197) % s), r * rh, 2, rh);
  }
}, 3);

export const woodTopTexture = () => canvasTexture(512, (ctx, s) => {
  ctx.fillStyle = "#e8dcc4"; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle = `rgba(166,132,88,${0.06 + Math.random() * 0.12})`;
    ctx.lineWidth = 0.8 + Math.random() * 2.2;
    ctx.beginPath();
    const y = Math.random() * s;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(s * 0.3, y + (Math.random() - 0.5) * 10, s * 0.7, y + (Math.random() - 0.5) * 10, s, y);
    ctx.stroke();
  }
});

export const fabricTexture = (base = "#cbb9a6") => canvasTexture(256, (ctx, s) => {
  ctx.fillStyle = base; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 9000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.07)";
    ctx.fillRect(Math.random() * s, Math.random() * s, 2, 1);
  }
}, 2);

export const rugTexture = () => canvasTexture(512, (ctx, s) => {
  ctx.fillStyle = "#ddd3c8"; ctx.fillRect(0, 0, s, s);
  for (let i = 0; i < 16000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,.09)" : "rgba(90,70,50,.08)";
    ctx.fillRect(Math.random() * s, Math.random() * s, 2, 2);
  }
  ctx.strokeStyle = "rgba(120,96,72,.65)";
  ctx.lineWidth = 10; ctx.strokeRect(24, 24, s - 48, s - 48);
  ctx.lineWidth = 3; ctx.strokeRect(52, 52, s - 104, s - 104);
});

export const screenTexture = () => canvasTexture(512, (ctx, s) => {
  const grad = ctx.createLinearGradient(0, 0, s, s);
  grad.addColorStop(0, "#243447"); grad.addColorStop(0.55, "#37506b"); grad.addColorStop(1, "#7d94ad");
  ctx.fillStyle = grad; ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = "rgba(255,255,255,.16)";
  for (let i = 0; i < 7; i++) ctx.fillRect(36, 44 + i * 34, 150 + ((i * 83) % 220), 13);
  ctx.fillStyle = "rgba(255,255,255,.28)";
  ctx.fillRect(36, s - 58, s - 72, 22);
});
