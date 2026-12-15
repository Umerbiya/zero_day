"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { DOOR_Z, OPEN_ANGLE_DEG, PRESETS, windowOf, type Pose, type Preset, type Vec3 } from "@/lib/catalog";
import { getState, scene, type Mode } from "@/lib/store";
import { doorAnim } from "./door-anim";

const sstep = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * x * (x * (x * 6 - 15) + 10);
};

function lerpPose(a: Pose, b: Pose, k: number, out: Pose) {
  for (let i = 0; i < 3; i++) {
    out.pos[i] = a.pos[i] + (b.pos[i] - a.pos[i]) * k;
    out.target[i] = a.target[i] + (b.target[i] - a.target[i]) * k;
  }
  out.fov = a.fov + (b.fov - a.fov) * k;
}

/** Key camera poses for the pinned macro-engineering section, derived from the door geometry. */
export function macroPoses(p: Preset) {
  const hingeX = -p.w / 2;
  const frontZ = DOOR_Z + p.t / 2;

  const weaveTarget: Vec3 = [hingeX + 0.4 * p.w, Math.min(1.25, p.h * 0.45), frontZ];
  const weave: Pose = {
    pos: [weaveTarget[0] + 0.38, weaveTarget[1] + 0.16, weaveTarget[2] + 1.15],
    target: weaveTarget,
    fov: 30,
  };

  // a pulled-back waypoint outside the swing radius of the opening door
  const mid: Pose = {
    pos: [hingeX + 1.45 * p.w, Math.min(1.5, p.h * 0.5), DOOR_Z + 1.6 * p.w],
    target: [hingeX + 0.5 * p.w, Math.min(1.25, p.h * 0.45), 0.2],
    fov: 32,
  };

  // window centre on the door's back skin when open
  const win = windowOf(p);
  const phi = (-OPEN_ANGLE_DEG * Math.PI) / 180;
  const lx = win.cx;
  const lz = -p.t / 2;
  const wx = hingeX + lx * Math.cos(phi) + lz * Math.sin(phi);
  const wz = DOOR_Z + (-lx * Math.sin(phi) + lz * Math.cos(phi));
  const nx = -Math.sin(phi);
  const nz = -Math.cos(phi);
  const wy = win.cy;
  const dist = 1.75;
  const cut: Pose = {
    pos: [wx + nx * dist, wy + 0.05, wz + nz * dist],
    target: [wx, wy, wz],
    fov: 32,
  };
  return { weave, mid, cut };
}

const KEYS: { t: number; id: "hero" | "weave" | "mid" | "cut" }[] = [
  { t: 0, id: "hero" },
  { t: 0.3, id: "weave" },
  { t: 0.4, id: "weave" },
  { t: 0.52, id: "mid" },
  { t: 0.62, id: "mid" },
  { t: 0.9, id: "cut" },
  { t: 1, id: "cut" },
];

const mk = (): Pose => ({ pos: [0, 0, 0], target: [0, 0, 0], fov: 32 });

interface RigState {
  pos: THREE.Vector3;
  target: THREE.Vector3;
  fov: number;
  sx: number;
  sy: number;
  yaw: number;
}
interface RigTmp {
  want: Pose;
  rel: THREE.Vector3;
}

/** Per-frame camera update (outside the component: it imperatively mutates the three.js camera). */
function stepCamera(
  camera: THREE.PerspectiveCamera,
  state: { size: { width: number; height: number }; clock: { elapsedTime: number } },
  dt: number,
  cur: RigState,
  tmp: RigTmp,
) {
    const s = getState();
    const preset = PRESETS[s.preset];
    const { width, height } = state.size;
    const aspect = width / height;
    const portrait = aspect < 1.1;
    const t = state.clock.elapsedTime;
    const rm = s.reducedMotion;
    const mode: Mode = s.mode;
    const want = tmp.want;
    let shiftX = 0;
    let shiftY = 0;
    let lambda = rm ? 22 : 2.6;
    let interactive = true;

    if (mode === "macro") {
      const poses = macroPoses(preset);
      const p = rm ? 0.3 : scene.macro;
      let i = 0;
      while (i < KEYS.length - 2 && p > KEYS[i + 1].t) i++;
      const k0 = KEYS[i];
      const k1 = KEYS[i + 1];
      const heroPose = preset.hero;
      const get = (id: (typeof KEYS)[number]["id"]) => (id === "hero" ? heroPose : poses[id]);
      lerpPose(get(k0.id), get(k1.id), sstep((p - k0.t) / Math.max(1e-4, k1.t - k0.t)), want);
      lambda = rm ? 22 : 6.5;
      interactive = false;
      shiftX = 0;
      shiftY = portrait ? 0.1 : 0;
    } else if (mode === "collection") {
      lerpPose(preset.collection, preset.collection, 0, want);
      shiftX = portrait ? 0 : 0.1;
      shiftY = portrait ? 0.14 : 0;
    } else if (mode === "consult") {
      // gentle three-quarter view, door offset left of the form
      const h = preset.hero;
      lerpPose({ ...h, pos: [-h.pos[0] * 1.2, h.pos[1], h.pos[2] * 0.85] }, { ...h, pos: [-h.pos[0] * 1.2, h.pos[1], h.pos[2] * 0.85] }, 0, want);
      shiftX = portrait ? 0 : -0.2;
      shiftY = portrait ? 0.16 : 0;
    } else {
      lerpPose(preset.hero, preset.hero, 0, want);
      shiftX = portrait ? 0 : 0.1;
      shiftY = portrait ? -0.2 : 0;
    }

    // portrait screens: widen the vertical field a touch so the door never clips
    const fovMul = portrait ? (mode === "hero" ? 1.55 : 1.3) : 1;

    // damped follow
    cur.pos.x = THREE.MathUtils.damp(cur.pos.x, want.pos[0], lambda, dt);
    cur.pos.y = THREE.MathUtils.damp(cur.pos.y, want.pos[1], lambda, dt);
    cur.pos.z = THREE.MathUtils.damp(cur.pos.z, want.pos[2], lambda, dt);
    cur.target.x = THREE.MathUtils.damp(cur.target.x, want.target[0], lambda, dt);
    cur.target.y = THREE.MathUtils.damp(cur.target.y, want.target[1], lambda, dt);
    cur.target.z = THREE.MathUtils.damp(cur.target.z, want.target[2], lambda, dt);
    cur.fov = THREE.MathUtils.damp(cur.fov, want.fov * fovMul, lambda, dt);
    cur.sx = THREE.MathUtils.damp(cur.sx, shiftX + (interactive && !portrait ? 0.05 * doorAnim.amt : 0), 3, dt);
    cur.sy = THREE.MathUtils.damp(cur.sy, shiftY, 3, dt);

    // yaw: drift (hero only) + pointer parallax + touch-drag, easing back to rest after a drag
    if (performance.now() - scene.lastDrag > 2800) scene.yaw = THREE.MathUtils.damp(scene.yaw, 0, 1.4, dt);
    const drift = !rm && mode === "hero" ? Math.sin(t * 0.22) * 0.1 : 0;
    const para = !rm && interactive ? scene.px * 0.07 : 0;
    // when the door is open, swing round so its cutaway back face is visible
  const openYaw = interactive ? 0.5 * doorAnim.amt : 0;
  const yawWant = interactive ? scene.yaw + para + drift + openYaw : 0;
    cur.yaw = THREE.MathUtils.damp(cur.yaw, yawWant, 5, dt);

    tmp.rel.copy(cur.pos).sub(cur.target);
    tmp.rel.applyAxisAngle(THREE.Object3D.DEFAULT_UP, cur.yaw);
    camera.position.copy(cur.target).add(tmp.rel);
    if (!rm && interactive) camera.position.y += scene.py * 0.12;
    camera.lookAt(cur.target);

    if (Math.abs(camera.fov - cur.fov) > 1e-3) camera.fov = cur.fov;
    camera.setViewOffset(width, height, -cur.sx * width, -cur.sy * height, width, height);
    camera.updateProjectionMatrix();
}

export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const cur = useMemo(
    () => ({
      pos: new THREE.Vector3(...PRESETS.axum.hero.pos),
      target: new THREE.Vector3(...PRESETS.axum.hero.target),
      fov: 32,
      sx: 0,
      sy: 0,
      yaw: 0,
    }),
    [],
  );
  const tmp = useMemo(() => ({ want: mk(), rel: new THREE.Vector3() }), []);

  useFrame((state, dt) => stepCamera(camera, state, dt, cur, tmp));

  return null;
}
