"use client";

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial } from "@react-three/drei";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import {
  DOOR_Z,
  HARDWARE_LOOK,
  OPEN_ANGLE_DEG,
  PRESETS,
  windowOf,
  type Preset,
} from "@/lib/catalog";
import { getState, setState, useApp } from "@/lib/store";
import { boxProjectUV, createCarbonTextures, type CarbonTextureSet } from "./carbon-textures";
import { CameraRig } from "./camera-rig";
import { doorAnim } from "./door-anim";


const OPEN_RAD = (OPEN_ANGLE_DEG * Math.PI) / 180;
const GOLD = "#C8A96A";

/* ------------------------------------------------------------------ */
/* materials                                                           */
/* ------------------------------------------------------------------ */

function useCarbonMaterials() {
  const gl = useThree((s) => s.gl);
  const bundle = useMemo(() => {
    const tx = createCarbonTextures(Math.min(8, gl.capabilities.getMaxAnisotropy()));
    const make = (set: CarbonTextureSet, o: THREE.MeshPhysicalMaterialParameters) =>
      new THREE.MeshPhysicalMaterial({
        map: set.map,
        normalMap: set.normal,
        normalScale: new THREE.Vector2(1, 1),
        roughnessMap: set.rough,
        roughness: 1,
        ...o,
      });
    return {
      tx,
      mats: {
        gloss: make(tx.gloss, {
          metalness: 0.35,
          clearcoat: 1,
          clearcoatRoughness: 0.035,
          envMapIntensity: 1.5,
        }),
        forged: make(tx.forged, {
          metalness: 0.25,
          clearcoat: 0.12,
          clearcoatRoughness: 0.55,
          envMapIntensity: 1.1,
        }),
        bronze: make(tx.bronze, {
          metalness: 0.5,
          clearcoat: 1,
          clearcoatRoughness: 0.06,
          envMapIntensity: 1.5,
        }),
      },
    };
  }, [gl]);

  useEffect(() => {
    return () => {
      bundle.tx.all.forEach((t) => t.dispose());
      Object.values(bundle.mats).forEach((m) => m.dispose());
    };
  }, [bundle]);

  return bundle.mats;
}

/* ------------------------------------------------------------------ */
/* geometry helpers                                                    */
/* ------------------------------------------------------------------ */

interface SlabProps {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  z0: number;
  z1: number;
  material: THREE.Material;
  r?: number;
  uv?: boolean;
}

/** A bevelled box defined by its min/max extents (door-local metres). */
function Slab({ x0, x1, y0, y1, z0, z1, material, r = 0.005, uv = true }: SlabProps) {
  const geo = useMemo(() => {
    const w = Math.max(0.002, x1 - x0);
    const h = Math.max(0.002, y1 - y0);
    const d = Math.max(0.002, z1 - z0);
    const rad = Math.max(0.0004, Math.min(r, w / 2 - 0.0004, h / 2 - 0.0004, d / 2 - 0.0004));
    const g = new RoundedBoxGeometry(w, h, d, 2, rad);
    if (uv) boxProjectUV(g, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
    return g;
  }, [x0, x1, y0, y1, z0, z1, r, uv]);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} material={material} position={[(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]} />;
}

/* ------------------------------------------------------------------ */
/* honeycomb core                                                      */
/* ------------------------------------------------------------------ */

function Honeycomb({
  width,
  height,
  depth,
  material,
}: {
  width: number;
  height: number;
  depth: number;
  material: THREE.Material;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const R = 0.036;
  const geo = useMemo(() => {
    const outer = new THREE.Shape();
    const hole = new THREE.Path();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 6 + (i * Math.PI) / 3;
      const ox = Math.cos(a) * R;
      const oy = Math.sin(a) * R;
      const ix = Math.cos(a) * (R - 0.0065);
      const iy = Math.sin(a) * (R - 0.0065);
      if (i === 0) {
        outer.moveTo(ox, oy);
        hole.moveTo(ix, iy);
      } else {
        outer.lineTo(ox, oy);
        hole.lineTo(ix, iy);
      }
    }
    outer.closePath();
    hole.closePath();
    outer.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(outer, { depth, bevelEnabled: false });
    g.translate(0, 0, -depth / 2);
    return g;
  }, [depth]);

  const cells = useMemo(() => {
    const out: [number, number][] = [];
    const dx = Math.sqrt(3) * (R - 0.0033);
    const dy = 1.5 * (R - 0.0033);
    const rows = Math.ceil(height / dy) + 1;
    const cols = Math.ceil(width / dx) + 1;
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const x = (i - (cols - 1) / 2) * dx + (j % 2 ? dx / 2 : 0);
        const y = (j - (rows - 1) / 2) * dy;
        if (Math.abs(x) < width / 2 - R * 0.55 && Math.abs(y) < height / 2 - R * 0.55) out.push([x, y]);
      }
    }
    return out;
  }, [width, height]);

  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const o = new THREE.Object3D();
    cells.forEach(([x, y], i) => {
      o.position.set(x, y, 0);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    });
    m.instanceMatrix.needsUpdate = true;
  }, [cells]);

  useEffect(() => () => geo.dispose(), [geo]);

  return <instancedMesh key={cells.length + "-" + depth} ref={ref} args={[geo, material, cells.length]} />;
}

/* ------------------------------------------------------------------ */
/* the door                                                            */
/* ------------------------------------------------------------------ */

function Handle({
  preset,
  hw,
  glass,
  ring,
  side,
}: {
  preset: Preset;
  hw: THREE.Material;
  glass: THREE.Material;
  ring: THREE.Material;
  side: 1 | -1;
}) {
  const { w, h, t } = preset;
  const barH = Math.min(1.15, h * 0.4);
  const x = w - 0.095;
  const y = Math.min(1.1, h * 0.42);
  const zSkin = (t / 2) * side;
  const zBar = zSkin + 0.06 * side;
  return (
    <group>
      {[-1, 1].map((k) => (
        <mesh
          key={k}
          material={hw}
          position={[x, y + k * (barH / 2 - 0.1), zSkin + 0.03 * side]}
          rotation={[Math.PI / 2, 0, 0]}
        >
          <cylinderGeometry args={[0.0075, 0.0075, 0.06, 16]} />
        </mesh>
      ))}
      <Slab x0={x - 0.016} x1={x + 0.016} y0={y - barH / 2} y1={y + barH / 2} z0={zBar - 0.017} z1={zBar + 0.017} material={hw} r={0.012} uv={false} />
      {/* biometric reader */}
      <mesh material={glass} position={[x, y + barH / 2 - 0.2, zBar + 0.0185 * side]}>
        <boxGeometry args={[0.024, 0.11, 0.004]} />
      </mesh>
      <mesh
        material={ring}
        position={[x, y + barH / 2 - 0.2, zBar + 0.0215 * side]}
        rotation={[0, side === 1 ? 0 : Math.PI, 0]}
      >
        <torusGeometry args={[0.0075, 0.0014, 8, 28]} />
      </mesh>
    </group>
  );
}

interface StepRefs {
  pivot: THREE.Group | null;
  cavity: THREE.PointLight | null;
  glow: THREE.MeshBasicMaterial | null;
  hw: THREE.MeshPhysicalMaterial;
  ring: THREE.MeshStandardMaterial;
  core: THREE.MeshStandardMaterial;
  hwTarget: { color: THREE.Color; metalness: number; roughness: number };
}

/** Per-frame door animation (kept outside the component: it mutates three.js objects imperatively). */
function stepDoor(dt: number, t: number, r: StepRefs) {
  const s = getState();
  const lam = s.reducedMotion ? 40 : 2.4;
  doorAnim.amt = THREE.MathUtils.damp(doorAnim.amt, s.open ? 1 : 0, lam, dt);
  const e = doorAnim.amt * doorAnim.amt * (3 - 2 * doorAnim.amt);
  if (r.pivot) r.pivot.rotation.y = -OPEN_RAD * e;
  // live hardware finish blend
  const k = 1 - Math.exp(-dt * 7);
  r.hw.color.lerp(r.hwTarget.color, k);
  r.hw.metalness += (r.hwTarget.metalness - r.hw.metalness) * k;
  r.hw.roughness += (r.hwTarget.roughness - r.hw.roughness) * k;
  r.ring.emissiveIntensity = 1.4 + Math.sin(t * 2.4) * 0.9;
  if (r.cavity) r.cavity.intensity = 0.3 + e * 4.5;
  r.core.emissiveIntensity = 0.2 + e * 0.55;
  if (r.glow) r.glow.opacity = 0.25 + e * 0.6;
}

function DoorModel() {
  const presetId = useApp((s) => s.preset);
  const carbonId = useApp((s) => s.carbon);
  const hardwareId = useApp((s) => s.hardware);
  const preset = PRESETS[presetId];
  const { w, h, t } = preset;
  const mats = useCarbonMaterials();
  const carbon = mats[carbonId];

  const pivot = useRef<THREE.Group>(null);
  const cavityLight = useRef<THREE.PointLight>(null);
  const glowMat = useRef<THREE.MeshBasicMaterial>(null);

  const hw = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: HARDWARE_LOOK.gold.color, metalness: 1, roughness: 0.22, envMapIntensity: 1.6 }),
    [],
  );
  const glass = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#050507", metalness: 0.2, roughness: 0.06, clearcoat: 1, envMapIntensity: 1.2 }),
    [],
  );
  const ring = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#2a2114", emissive: new THREE.Color(GOLD), emissiveIntensity: 1.5, roughness: 0.4 }),
    [],
  );
  const core = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#3d3018",
        emissive: new THREE.Color("#a87a2c"),
        emissiveIntensity: 0.3,
        metalness: 0.1,
        roughness: 0.6,
        envMapIntensity: 0.22,
      }),
    [],
  );
  const accent = useMemo(
    () => new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.3, emissive: new THREE.Color("#5a4520"), emissiveIntensity: 0.35 }),
    [],
  );
  useEffect(
    () => () => {
      [hw, glass, ring, core, accent].forEach((m) => m.dispose());
    },
    [hw, glass, ring, core, accent],
  );

  const hwTarget = useMemo(() => {
    const l = HARDWARE_LOOK[hardwareId];
    return { color: new THREE.Color(l.color), metalness: l.metalness, roughness: l.roughness };
  }, [hardwareId]);

  const win = windowOf(preset);
  const wx0 = win.cx - win.winW / 2;
  const wx1 = win.cx + win.winW / 2;
  const wy0 = win.cy - win.winH / 2;
  const wy1 = win.cy + win.winH / 2;
  const skin = 0.014;
  const rail = 0.03;
  const frontZ0 = t / 2 - skin;
  const backZ1 = -t / 2 + skin;
  const split = w * 0.82;

  useFrame((state, dt) =>
    stepDoor(dt, state.clock.elapsedTime, {
      pivot: pivot.current,
      cavity: cavityLight.current,
      glow: glowMat.current,
      hw,
      ring,
      core,
      hwTarget,
    }),
  );

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return; // was a drag
    const target = e.nativeEvent.target as HTMLElement | null;
    if (target?.closest("a,button,input,select,textarea,label,[role=dialog],[data-no-door]")) return;
    const mode = getState().mode;
    if (mode !== "hero" && mode !== "collection") return;
    e.stopPropagation();
    setState({ open: !getState().open });
  };
  const onOver = (e: ThreeEvent<PointerEvent>) => {
    const target = e.nativeEvent.target as HTMLElement | null;
    if (target?.closest("a,button,input,select,textarea,label,[role=dialog],[data-no-door]")) return;
    const mode = getState().mode;
    if (mode === "hero" || mode === "collection") document.body.style.cursor = "pointer";
  };
  const onOut = () => {
    document.body.style.cursor = "";
  };

  return (
    <group
      ref={pivot}
      position={[-w / 2, 0, DOOR_Z]}
      onClick={onClick}
      onPointerOver={onOver}
      onPointerMove={onOver}
      onPointerOut={onOut}
    >
      {/* perimeter rails */}
      <Slab x0={0} x1={rail} y0={0} y1={h} z0={-t / 2} z1={t / 2} material={carbon} r={0.008} />
      <Slab x0={w - rail} x1={w} y0={0} y1={h} z0={-t / 2} z1={t / 2} material={carbon} r={0.008} />
      <Slab x0={rail} x1={w - rail} y0={h - rail} y1={h} z0={-t / 2} z1={t / 2} material={carbon} r={0.008} />
      <Slab x0={rail} x1={w - rail} y0={0} y1={rail} z0={-t / 2} z1={t / 2} material={carbon} r={0.008} />

      {/* front skins with a gold reveal line between them */}
      <Slab x0={rail} x1={split - 0.006} y0={rail} y1={h - rail} z0={frontZ0} z1={t / 2} material={carbon} r={0.005} />
      <Slab x0={split + 0.006} x1={w - rail} y0={rail} y1={h - rail} z0={frontZ0} z1={t / 2} material={carbon} r={0.005} />
      <Slab x0={split - 0.006} x1={split + 0.006} y0={rail} y1={h - rail} z0={frontZ0 + 0.004} z1={t / 2 - 0.002} material={hw} r={0.002} uv={false} />

      {/* back skin, with the cutaway window */}
      <Slab x0={rail} x1={wx0} y0={rail} y1={h - rail} z0={-t / 2} z1={backZ1} material={carbon} r={0.004} />
      <Slab x0={wx1} x1={w - rail} y0={rail} y1={h - rail} z0={-t / 2} z1={backZ1} material={carbon} r={0.004} />
      <Slab x0={wx0} x1={wx1} y0={wy1} y1={h - rail} z0={-t / 2} z1={backZ1} material={carbon} r={0.004} />
      <Slab x0={wx0} x1={wx1} y0={rail} y1={wy0} z0={-t / 2} z1={backZ1} material={carbon} r={0.004} />
      {/* gold window bezel */}
      <Slab x0={wx0 - 0.008} x1={wx0} y0={wy0 - 0.008} y1={wy1 + 0.008} z0={-t / 2 - 0.004} z1={backZ1} material={accent} r={0.002} uv={false} />
      <Slab x0={wx1} x1={wx1 + 0.008} y0={wy0 - 0.008} y1={wy1 + 0.008} z0={-t / 2 - 0.004} z1={backZ1} material={accent} r={0.002} uv={false} />
      <Slab x0={wx0} x1={wx1} y0={wy1} y1={wy1 + 0.008} z0={-t / 2 - 0.004} z1={backZ1} material={accent} r={0.002} uv={false} />
      <Slab x0={wx0} x1={wx1} y0={wy0 - 0.008} y1={wy0} z0={-t / 2 - 0.004} z1={backZ1} material={accent} r={0.002} uv={false} />

      {/* illuminated honeycomb structural core */}
      <group position={[win.cx, win.cy, 0]}>
        <Honeycomb width={win.winW} height={win.winH} depth={frontZ0 - backZ1} material={core} />
        <mesh position={[0, 0, frontZ0 - 0.003]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[win.winW + 0.02, win.winH + 0.02]} />
          <meshBasicMaterial ref={glowMat} color="#d9a24a" transparent opacity={0.25} toneMapped={false} />
        </mesh>
        <pointLight ref={cavityLight} color="#ffc872" intensity={0.4} distance={3.2} decay={1.6} position={[0, 0, 0.0]} />
      </group>

      {/* handles on both faces */}
      <Handle preset={preset} hw={hw} glass={glass} ring={ring} side={1} />
      <Handle preset={preset} hw={hw} glass={glass} ring={ring} side={-1} />

      {/* concealed pivot hinges (top + bottom) */}
      <mesh material={hw} position={[0.0, h + 0.008, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 0.016, 28]} />
      </mesh>
      <mesh material={hw} position={[0.0, 0.003, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.006, 32]} />
      </mesh>

      {/* multi-point lock bolts */}
      {preset.bolts &&
        [0.22, 0.9, 1.6, 2.35].map((y) => (
          <Slab key={y} x0={w - 0.002} x1={w + 0.016} y0={y - 0.035} y1={y + 0.035} z0={-0.018} z1={0.018} material={hw} r={0.004} uv={false} />
        ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* wall, frame, interior and floor                                     */
/* ------------------------------------------------------------------ */

function Architecture() {
  const preset = PRESETS[useApp((s) => s.preset)];
  const { w, h, t } = preset;
  const width = useThree((s) => s.size.width);
  const xL = -w / 2 - (t / 2 + 0.012);
  const xR = w / 2 + 0.012;
  const yTop = h + 0.02;
  const wallH = h + 6;
  const wall = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#17191e", roughness: 0.7, metalness: 0.25, envMapIntensity: 1.0 }),
    [],
  );
  const room = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#241f19", roughness: 0.85, metalness: 0.1, side: THREE.BackSide }),
    [],
  );
  const slit = useMemo(() => new THREE.MeshBasicMaterial({ color: "#ffe3b0", toneMapped: false }), []);
  const line = useMemo(
    () => new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.28, emissive: new THREE.Color("#6b5224"), emissiveIntensity: 0.5 }),
    [],
  );
  const roomLight = useRef<THREE.PointLight>(null);
  useEffect(
    () => () => {
      [wall, room, slit, line].forEach((m) => m.dispose());
    },
    [wall, room, slit, line],
  );

  useFrame(() => {
    const e = doorAnim.amt * doorAnim.amt * (3 - 2 * doorAnim.amt);
    if (roomLight.current) roomLight.current.intensity = 0.8 + e * 38;
    slit.color.setScalar(0.55 + e * 0.45).multiply(new THREE.Color("#ffe3b0"));
  });

  const front = 0.12;
  const back = -0.5;
  const zc = (front + back) / 2;
  const depth = front - back;

  return (
    <group>
      {/* wall around the recessed opening */}
      <mesh material={wall} position={[(-12 + xL) / 2, wallH / 2, zc]}>
        <boxGeometry args={[xL + 12, wallH, depth]} />
      </mesh>
      <mesh material={wall} position={[(xR + 12) / 2, wallH / 2, zc]}>
        <boxGeometry args={[12 - xR, wallH, depth]} />
      </mesh>
      <mesh material={wall} position={[(xL + xR) / 2, (yTop + wallH) / 2, zc]}>
        <boxGeometry args={[xR - xL, wallH - yTop, depth]} />
      </mesh>
      {/* gold hairline around the opening */}
      <mesh material={line} position={[xL + 0.003, yTop / 2, front + 0.001]}>
        <boxGeometry args={[0.006, yTop, 0.004]} />
      </mesh>
      <mesh material={line} position={[xR - 0.003, yTop / 2, front + 0.001]}>
        <boxGeometry args={[0.006, yTop, 0.004]} />
      </mesh>
      <mesh material={line} position={[(xL + xR) / 2, yTop - 0.003, front + 0.001]}>
        <boxGeometry args={[xR - xL, 0.006, 0.004]} />
      </mesh>

      {/* interior room */}
      <mesh material={room} position={[0, (h + 0.05) / 2 - 0.02, -4.5]}>
        <boxGeometry args={[9, h + 0.07, 8]} />
      </mesh>
      {[-2.6, 0, 2.6].map((x) => (
        <mesh key={x} material={slit} position={[x, h * 0.45, -8.42]}>
          <boxGeometry args={[0.07, h * 0.7, 0.04]} />
        </mesh>
      ))}
      <pointLight ref={roomLight} color="#ffd9a0" position={[0, h * 0.55, -2.6]} distance={16} decay={1.7} intensity={0.8} />

      {/* polished floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]}>
        <planeGeometry args={[44, 44]} />
        {width > 820 ? (
          <MeshReflectorMaterial
            blur={[260, 70]}
            resolution={512}
            mixBlur={1}
            mixStrength={0.55}
            mirror={0.55}
            roughness={1}
            depthScale={0.8}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.3}
            color="#0c0c0f"
            metalness={0.6}
          />
        ) : (
          <meshStandardMaterial color="#0c0c0f" roughness={0.4} metalness={0.7} />
        )}
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* lighting                                                            */
/* ------------------------------------------------------------------ */

function Lights() {
  return (
    <>
      <ambientLight intensity={0.12} />
      <spotLight position={[3.5, 7, 7.5]} angle={0.55} penumbra={1} intensity={520} color="#fff0d6" distance={50} decay={2} />
      <directionalLight position={[-7, 3.2, 3]} intensity={3.4} color="#b9ceff" />
      <directionalLight position={[7, 2.8, 4]} intensity={3.6} color="#ffd7a1" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#050506"]} />
        {/* tall strip lights: streak across bevels and clearcoat as the camera moves */}
        <Lightformer form="rect" intensity={14} color="#fff4e0" position={[5, 3, 3]} scale={[1.4, 9, 1]} target={[0, 1.5, 0]} />
        <Lightformer form="rect" intensity={12} color="#cfe0ff" position={[-5, 3, 2.5]} scale={[1.2, 9, 1]} target={[0, 1.5, 0]} />
        <Lightformer form="rect" intensity={5} color="#ffffff" position={[0, 7, 2]} scale={[10, 3, 1]} target={[0, 0, 0]} />
        {/* large soft box behind the camera gives flat faces a gradient sheen */}
        <Lightformer form="rect" intensity={0.9} color="#ffffff" position={[-2, 2.5, 10]} scale={[9, 6, 1]} target={[0, 1.5, 0]} />
        <Lightformer form="rect" intensity={3} color="#C8A96A" position={[0, 2, -6]} scale={[10, 5, 1]} target={[0, 1.5, 0]} />
        <Lightformer form="ring" intensity={2.5} color="#ffffff" position={[3, 2, 8]} scale={4} target={[0, 1.5, 0]} />
      </Environment>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* canvas                                                              */
/* ------------------------------------------------------------------ */

export default function DoorCanvas() {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ fov: 32, near: 0.05, far: 80, position: [1.9, 1.8, 8.8] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      eventPrefix="client"
      onCreated={() => {
        requestAnimationFrame(() => requestAnimationFrame(() => setState({ webgl: "ready" })));
      }}
      style={{ position: "absolute", inset: 0 }}
    >
      <color attach="background" args={["#0A0A0C"]} />
      <fog attach="fog" args={["#0A0A0C", 16, 42]} />
      <Lights />
      <Architecture />
      <DoorModel />
      <CameraRig />
    </Canvas>
  );
}
