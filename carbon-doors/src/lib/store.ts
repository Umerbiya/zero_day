import { useSyncExternalStore } from "react";
import {
  DEFAULT_PRESET,
  PRESETS,
  type CarbonId,
  type HardwareId,
  type PresetId,
} from "./catalog";

export type Lang = "en" | "am";
export type Mode = "hero" | "macro" | "collection" | "consult";
export type QuoteMode = "quote" | "visit";
export type WebglStatus = "pending" | "ready" | "unsupported";

export interface AppState {
  lang: Lang;
  open: boolean;
  carbon: CarbonId;
  hardware: HardwareId;
  preset: PresetId;
  mode: Mode;
  quoteOpen: boolean;
  quoteMode: QuoteMode;
  hudExpanded: boolean;
  hudPulse: number;
  webgl: WebglStatus;
  reducedMotion: boolean;
}

const initial: AppState = {
  lang: "en",
  open: false,
  carbon: PRESETS[DEFAULT_PRESET].carbon,
  hardware: PRESETS[DEFAULT_PRESET].hardware,
  preset: DEFAULT_PRESET,
  mode: "hero",
  quoteOpen: false,
  quoteMode: "quote",
  hudExpanded: false,
  hudPulse: 0,
  webgl: "pending",
  reducedMotion: false,
};

let state: AppState = initial;
const listeners = new Set<() => void>();

export const getState = () => state;

export function setState(patch: Partial<AppState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Subscribe to a primitive slice of the app state. */
export function useApp<T extends string | number | boolean>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(initial),
  );
}

export function selectPreset(id: PresetId) {
  const p = PRESETS[id];
  setState({ preset: id, carbon: p.carbon, hardware: p.hardware });
}

export function openQuote(mode: QuoteMode = "quote") {
  setState({ quoteOpen: true, quoteMode: mode });
}

/**
 * Mutable, non-reactive scene values read every frame by the R3F loop
 * (written by GSAP ScrollTrigger / pointer handlers without re-rendering React).
 */
export const scene = {
  /** 0..1 progress through the pinned engineering section */
  macro: 0,
  /** normalised pointer -1..1 */
  px: 0,
  py: 0,
  /** touch-drag yaw offset (radians) */
  yaw: 0,
  lastDrag: 0,
};
