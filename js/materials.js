// 共有マテリアル。質感の調整はここに集約する。
import * as THREE from "three";
import { woodTopTexture, fabricTexture, rugTexture, screenTexture } from "./textures.js?v=1798432953";

let cache = null;
export function materials() {
  if (cache) return cache;
  const std = (opts) => new THREE.MeshStandardMaterial(opts);
  cache = {
    woodTop: std({ map: woodTopTexture(), roughness: 0.55, metalness: 0.02 }),
    whiteBoard: std({ color: 0xf7f4ec, roughness: 0.4 }),
    metalDark: std({ color: 0x3c4148, roughness: 0.38, metalness: 0.78 }),
    metalLight: std({ color: 0xb9bec6, roughness: 0.3, metalness: 0.85 }),
    plasticBlack: std({ color: 0x1e2126, roughness: 0.55, metalness: 0.1 }),
    plasticWhite: std({ color: 0xf2f2f0, roughness: 0.5 }),
    fabricChair: std({ map: fabricTexture("#9aa7b4"), roughness: 0.95 }),
    leatherRelax: std({ map: fabricTexture("#8a6a52"), roughness: 0.62 }),
    cushion: std({ map: fabricTexture("#a07c5f"), roughness: 0.8 }),
    rug: std({ map: rugTexture(), roughness: 1 }),
    carpet: std({ map: fabricTexture("#b9c4c6"), roughness: 1 }),
    shelfWood: std({ map: woodTopTexture(), roughness: 0.65 }),
    screen: new THREE.MeshStandardMaterial({
      map: screenTexture(), emissive: 0xffffff, emissiveMap: screenTexture(),
      emissiveIntensity: 0.55, roughness: 0.25
    }),
    speakerBody: std({ color: 0x26282e, roughness: 0.42, metalness: 0.25 }),
    cone: std({ color: 0xd6d6d6, roughness: 0.5, metalness: 0.35 }),
    paper: std({ color: 0xfbfaf5, roughness: 0.9 })
  };
  return cache;
}

export const BOOK_COLORS = [0x8c4a3c, 0x3c5a78, 0x5a7050, 0xb08a4a, 0x6a5a8c, 0x9a9a92, 0x445566, 0xa66a4a];
