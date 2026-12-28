// Three.jsシーン・部屋・照明・視点
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { buildItem } from "./builders.js?v=1798432953";
import { typeOf } from "./types.js?v=1798432953";
import { woodFloorTexture } from "./textures.js?v=1798432953";

// 照明プリセット。追加はここに1エントリ。
export const LIGHTING = {
  day:     { label: "昼", bg: 0xececea, hemi: 1.0, sun: 1.7, sunColor: 0xfff2e0, cove: 0.0, exposure: 1.05 },
  evening: { label: "夕方", bg: 0xe8ded2, hemi: 0.55, sun: 0.7, sunColor: 0xffc890, cove: 1.4, exposure: 1.0 },
  night:   { label: "夜（間接照明）", bg: 0x2c3038, hemi: 0.22, sun: 0.0, sunColor: 0xffffff, cove: 2.6, exposure: 1.1 }
};

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xececea);
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 10, 60000);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);
  renderer.domElement.addEventListener("webglcontextlost", e => {
    e.preventDefault();
    const note = document.createElement("div");
    note.textContent = "描画が停止しました。再読み込みしてください。";
    note.style.cssText = "position:fixed;inset:auto 12px 12px 12px;z-index:99;background:#fff;border:1px solid #c00;padding:12px;font-size:14px";
    document.body.appendChild(note);
  });

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.495;
  // LEFTは家具ドラッグ用に無効化（nullはOrbitControls内部状態を壊すため-1を使う）
  controls.mouseButtons = { LEFT: -1, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };
  controls.minDistance = 700;
  controls.maxDistance = 22000;
  controls.zoomSpeed = 0.32;
  controls.enableZoom = false; // ホイールは自前処理（高解像度ホイールのdelta暴走対策）
  renderer.domElement.addEventListener("wheel", e => {
    e.preventDefault();
    const delta = Math.max(-60, Math.min(60, e.deltaY));
    const offset = camera.position.clone().sub(controls.target);
    const dist = Math.min(controls.maxDistance,
      Math.max(controls.minDistance, offset.length() * Math.exp(delta * 0.0016)));
    offset.setLength(dist);
    camera.position.copy(controls.target).add(offset);
    controls.update();
  }, { passive: false });
  controls.rotateSpeed = 0.75;
  controls.enablePan = true;
  controls.screenSpacePanning = false;
  controls.touches = { ONE: -1, TWO: THREE.TOUCH.DOLLY_ROTATE };

  const hemi = new THREE.HemisphereLight(0xffffff, 0xcfc8bd, 1.0);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff2e0, 1.7);
  sun.position.set(4500, 7500, 2800);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -6500; sun.shadow.camera.right = 6500;
  sun.shadow.camera.top = 6500; sun.shadow.camera.bottom = -6500;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  // 間接照明（コーブ）用ポイントライト2灯：作業側／リラックス側
  const coveL = new THREE.PointLight(0xffe2b8, 0, 9000, 1.6);
  const coveR = new THREE.PointLight(0xffd9a8, 0, 9000, 1.6);
  scene.add(coveL, coveR);
  let coveStrips = [];

  function setLighting(state, mode) {
    const p = LIGHTING[mode] || LIGHTING.day;
    scene.background.set(p.bg);
    hemi.intensity = p.hemi;
    sun.intensity = p.sun;
    sun.color.set(p.sunColor);
    renderer.toneMappingExposure = p.exposure;
    coveL.position.set(state.roomW * 0.22, 2450, state.roomD / 2);
    coveR.position.set(state.roomW * 0.8, 2450, state.roomD / 2);
    coveL.intensity = coveR.intensity = p.cove * 2_200_000;
    for (const s of coveStrips) s.material.emissiveIntensity = p.cove > 0 ? 2.2 : 0.12;
  }

  const itemGroup = new THREE.Group();
  scene.add(itemGroup);
  let roomGroup = null;
  const meshes = new Map();
  const floorTex = woodFloorTexture();

  function buildRoom(state) {
    if (roomGroup) scene.remove(roomGroup);
    roomGroup = new THREE.Group();
    coveStrips = [];
    const W = state.roomW, D = state.roomD, H = 2600;
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(W, D),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(W / 2, 0, D / 2);
    floor.receiveShadow = true;
    roomGroup.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xf3efe7, roughness: 0.96, side: THREE.DoubleSide, transparent: true, opacity: 0.6
    });
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xdcd4c6, roughness: 0.8 });
    const mkWall = (w, x, z, ry) => {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, H), wallMat);
      wall.position.set(x, H / 2, z); wall.rotation.y = ry;
      wall.receiveShadow = true;
      roomGroup.add(wall);
      const base = new THREE.Mesh(new THREE.BoxGeometry(w, 90, 18), baseMat);
      base.position.set(x, 45, z); base.rotation.y = ry;
      roomGroup.add(base);
      // 天井際のコーブ照明ストリップ
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.96, 26, 26),
        new THREE.MeshStandardMaterial({ color: 0xfff4dd, emissive: 0xffdfae, emissiveIntensity: 0.12 })
      );
      strip.position.set(x, H - 70, z); strip.rotation.y = ry;
      coveStrips.push(strip);
      roomGroup.add(strip);
    };
    mkWall(W, W / 2, 0, 0);
    mkWall(W, W / 2, D, Math.PI);
    mkWall(D, 0, D / 2, Math.PI / 2);
    mkWall(D, W, D / 2, -Math.PI / 2);
    scene.add(roomGroup);
  }

  function disposeGroup(group) {
    group.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  }
  function rebuild(state, selectedId) {
    if (roomGroup) disposeGroup(roomGroup);
    disposeGroup(itemGroup);
    buildRoom(state);
    itemGroup.clear();
    meshes.clear();
    const sorted = [...state.items].sort(
      (a, b) => (typeOf(a).floor ? 0 : 1) - (typeOf(b).floor ? 0 : 1)
    );
    for (const it of sorted) {
      const g = buildItem(it, it.id === selectedId);
      meshes.set(it.id, g);
      itemGroup.add(g);
    }
  }

  function setView(state, kind) {
    const cx = state.roomW / 2, cy = state.roomD / 2;
    if (kind === "top") {
      camera.position.set(cx, Math.max(state.roomW, state.roomD) * 1.25, cy + 1);
      controls.target.set(cx, 0, cy);
    } else if (kind === "chair") {
      const relax = state.items.find(i => i.type === "relax");
      const speakers = state.items.filter(i => i.type === "speaker");
      if (relax && speakers.length) {
        const tx = speakers.reduce((s, sp) => s + sp.x, 0) / speakers.length;
        const ty = speakers.reduce((s, sp) => s + sp.y, 0) / speakers.length;
        camera.position.set(relax.x, 1150, relax.y);
        controls.target.set(tx, 1100, ty);
      }
    } else if (kind === "desk") {
      const desk = state.items.find(i => i.type === "pcdesk");
      if (desk) {
        camera.position.set(desk.x, 1250, desk.y + 950);
        controls.target.set(desk.x, 800, desk.y - 200);
      }
    } else {
      camera.position.set(cx + state.roomW * 0.55, 5200, cy + state.roomD * 0.95);
      controls.target.set(cx, 0, cy);
    }
    controls.update();
  }

  addEventListener("resize", () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
  renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });

  return { scene, camera, renderer, controls, itemGroup, meshes, rebuild, setView, setLighting };
}
