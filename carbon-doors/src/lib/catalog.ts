export type Vec3 = [number, number, number];

export const CARBON_IDS = ["gloss", "forged", "bronze"] as const;
export type CarbonId = (typeof CARBON_IDS)[number];

export const HARDWARE_IDS = ["gold", "titanium", "obsidian"] as const;
export type HardwareId = (typeof HARDWARE_IDS)[number];

export const PRESET_IDS = ["axum", "entoto", "bole"] as const;
export type PresetId = (typeof PRESET_IDS)[number];

export interface Pose {
  pos: Vec3;
  target: Vec3;
  fov: number;
}

export interface Preset {
  id: PresetId;
  /** door width / height / thickness in metres */
  w: number;
  h: number;
  t: number;
  bolts: boolean;
  carbon: CarbonId;
  hardware: HardwareId;
  hero: Pose;
  collection: Pose;
}

/** Rotate a pose around its target (azimuth, radians), scale its distance and lift the camera. */
function orbit(p: Pose, az: number, dist: number, dy: number): Pose {
  const rx = p.pos[0] - p.target[0];
  const rz = p.pos[2] - p.target[2];
  const c = Math.cos(az);
  const s = Math.sin(az);
  return {
    pos: [p.target[0] + (rx * c + rz * s) * dist, p.pos[1] + dy, p.target[2] + (-rx * s + rz * c) * dist],
    target: p.target,
    fov: p.fov,
  };
}

const HERO = {
  axum: { pos: [1.9, 1.8, 8.8], target: [0, 1.55, 0], fov: 32 } as Pose,
  entoto: { pos: [1.5, 1.3, 6.2], target: [0, 1.15, 0], fov: 32 } as Pose,
  bole: { pos: [1.5, 1.45, 7.2], target: [0, 1.3, 0], fov: 32 } as Pose,
};

export const PRESETS: Record<PresetId, Preset> = {
  axum: {
    id: "axum",
    w: 1.5,
    h: 3.3,
    t: 0.14,
    bolts: false,
    carbon: "bronze",
    hardware: "gold",
    hero: HERO.axum,
    collection: orbit(HERO.axum, 0.5, 1, -0.2),
  },
  entoto: {
    id: "entoto",
    w: 1.05,
    h: 2.4,
    t: 0.1,
    bolts: false,
    carbon: "forged",
    hardware: "titanium",
    hero: HERO.entoto,
    collection: orbit(HERO.entoto, 0.72, 1, 0.1),
  },
  bole: {
    id: "bole",
    w: 1.3,
    h: 2.7,
    t: 0.18,
    bolts: true,
    carbon: "gloss",
    hardware: "obsidian",
    hero: HERO.bole,
    collection: orbit(HERO.bole, 0.62, 1, -0.1),
  },
};

export const DEFAULT_PRESET: PresetId = "axum";

export const OPEN_ANGLE_DEG = 75;
/** Door slab centre line, relative to the wall front. */
export const DOOR_Z = -0.14;

export const HARDWARE_LOOK: Record<HardwareId, { color: string; metalness: number; roughness: number }> = {
  gold: { color: "#C8A96A", metalness: 1, roughness: 0.22 },
  titanium: { color: "#A9ADB4", metalness: 1, roughness: 0.4 },
  obsidian: { color: "#0d0d10", metalness: 0.85, roughness: 0.3 },
};

export const HARDWARE_SWATCH: Record<HardwareId, string> = {
  gold: "#C8A96A",
  titanium: "#A9ADB4",
  obsidian: "#0d0d10",
};

export const CARBON_SWATCH: Record<CarbonId, string> = {
  gloss: "linear-gradient(135deg,#2a2d34,#0b0c0e 55%,#23262c)",
  forged: "linear-gradient(135deg,#1a1b1e,#101113 50%,#1d1e22)",
  bronze: "linear-gradient(135deg,#3a2f1d,#0e0d0b 50%,#5a4724)",
};

/** Geometry of the cutaway window in the door's back skin (door-local metres). */
export function windowOf(p: Preset) {
  const winW = p.w * 0.5;
  const winH = Math.min(0.95, p.h * 0.36);
  return { winW, winH, cx: p.w * 0.55, cy: p.h * 0.4 };
}
