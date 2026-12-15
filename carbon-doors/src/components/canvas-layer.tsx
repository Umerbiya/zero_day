"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, type ReactNode } from "react";
import { setState, useApp } from "@/lib/store";
import { StaticDoor } from "./static-door";

const DoorCanvas = dynamic(() => import("./three/door-scene"), { ssr: false });

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    setState({ webgl: "unsupported" });
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Sticky, full-bleed backdrop: static CSS door first, WebGL canvas fades in over it. */
export function CanvasLayer() {
  const status = useApp((s) => s.webgl);

  useEffect(() => {
    if (!hasWebGL()) setState({ webgl: "unsupported" });
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-obsidian">
      <StaticDoor visible={status !== "ready"} highContrast={status === "unsupported"} />
      {status !== "unsupported" && (
        <div className={`absolute inset-0 transition-opacity duration-1000 ${status === "ready" ? "opacity-100" : "opacity-0"}`}>
          <Boundary>
            <DoorCanvas />
          </Boundary>
        </div>
      )}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(120% 90% at 50% 40%, transparent 55%, rgba(10,10,12,0.75) 100%)" }}
      />
    </div>
  );
}
