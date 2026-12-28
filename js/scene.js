// Three.jsシーン・部屋・視点
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { buildItem } from "./builders.js";
import { typeOf } from "./types.js";

export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xececea);
  const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 10, 60000);
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.495;
  controls.mouseButtons = { LEFT: null, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE };

  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc8bd, 1.05));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(4000, 7000, 2500);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -6000; sun.shadow.camera.right = 6000;
  sun.shadow.camera.top = 6000; sun.shadow.camera.bottom = -6000;
  scene.add(sun);

  const itemGroup = new THREE.Group();
  scene.add(itemGroup);
  let roomGroup = null;
  const meshes = new Map();

  function buildRoom(state) {
    if (roomGroup) scene.remove(roomGroup);
    roomGroup = new THREE.Group();
    const W = state.roomW, D = state.roomD, H = 2600;
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(W, D),
      new THREE.MeshStandardMaterial({ color: 0xd9cfc0, roughness: 0.95 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(W / 2, 0, D / 2);
    floor.receiveShadow = true;
    roomGroup.add(floor);
    const grid = new THREE.GridHelper(Math.max(W, D), Math.max(W, D) / 500, 0xbbbbbb, 0xd8d8d8);
    grid.position.set(W / 2, 2, D / 2);
    roomGroup.add(grid);
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0xf5f2ec, roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.55
    });
    const mkWall = (w, x, z, ry) => {
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(w, H), wallMat);
      wall.position.set(x, H / 2, z); wall.rotation.y = ry;
      roomGroup.add(wall);
    };
    mkWall(W, W / 2, 0, 0);
    mkWall(W, W / 2, D, Math.PI);
    mkWall(D, 0, D / 2, Math.PI / 2);
    mkWall(D, W, D / 2, -Math.PI / 2);
    scene.add(roomGroup);
  }

  function rebuild(state, selectedId) {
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

  return { scene, camera, renderer, controls, itemGroup, meshes, rebuild, setView };
}
