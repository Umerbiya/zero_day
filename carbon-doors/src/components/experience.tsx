"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CanvasLayer } from "@/components/canvas-layer";
import { Nav } from "@/components/nav";
import { Hud } from "@/components/hud";
import { QuoteDrawer } from "@/components/quote-drawer";
import { Hero } from "@/components/sections/hero";
import { Engineering } from "@/components/sections/engineering";
import { Collection } from "@/components/sections/collection";
import { Consult } from "@/components/sections/consult";
import { DICT } from "@/lib/i18n";
import { scene, setState, useApp, type Lang, type Mode } from "@/lib/store";

const INTERACTIVE = "a,button,input,select,textarea,label,[role=dialog],[data-no-door]";

export function Experience() {
  const lang = useApp((s) => s.lang);
  const rm = useApp((s) => s.reducedMotion);
  const webgl = useApp((s) => s.webgl);

  /* language: restore choice, reflect on <html>, persist */
  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("zemen-lang");
    } catch {}
    const initial: Lang | null = saved === "am" || saved === "en" ? saved : navigator.language?.toLowerCase().startsWith("am") ? "am" : null;
    if (initial) setState({ lang: initial });
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem("zemen-lang", lang);
    } catch {}
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, [lang]);

  /* prefers-reduced-motion */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setState({ reducedMotion: mq.matches });
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /* pointer parallax (mouse) + touch-drag rotation */
  useEffect(() => {
    let down = false;
    let lastX = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "touch") return;
      if ((e.target as HTMLElement | null)?.closest(INTERACTIVE)) return;
      down = true;
      lastX = e.clientX;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        scene.px = (e.clientX / window.innerWidth) * 2 - 1;
        scene.py = -((e.clientY / window.innerHeight) * 2 - 1);
        return;
      }
      if (!down) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      scene.yaw = Math.max(-0.7, Math.min(0.7, scene.yaw + dx * 0.006));
      scene.lastDrag = performance.now();
    };
    const onUp = () => {
      down = false;
    };
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  /* GSAP ScrollTrigger choreography */
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const setMode = (m: Mode) => () => setState({ mode: m });
    let macroOpened = false;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      /* ---- engineering: pinned, scrubbed camera zoom + callouts ---- */
      if (!rm) {
        const callouts = gsap.utils.toArray<HTMLElement>("[data-callout]");
        const buildMacro = (times: { in: number; out?: number }[]) => {
          const tl = gsap.timeline({
            defaults: { ease: "power2.out" },
            scrollTrigger: {
              trigger: "#engineering",
              start: "top top",
              end: "+=320%",
              pin: true,
              scrub: 0.6,
              anticipatePin: 1,
              onEnter: setMode("macro"),
              onEnterBack: setMode("macro"),
              onLeave: () => {
                setState({ mode: "collection" });
                if (macroOpened) {
                  macroOpened = false;
                  setState({ open: false });
                }
              },
              onLeaveBack: setMode("hero"),
              onUpdate: (self) => {
                scene.macro = self.progress;
                if (self.progress > 0.5 && !macroOpened) {
                  macroOpened = true;
                  setState({ open: true });
                } else if (self.progress < 0.44 && macroOpened) {
                  macroOpened = false;
                  setState({ open: false });
                }
              },
            },
          });
          callouts.forEach((el, i) => {
            const t = times[i];
            tl.fromTo(el, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.07 }, t.in);
            if (t.out !== undefined) tl.to(el, { autoAlpha: 0, y: -18, duration: 0.05, ease: "power1.in" }, t.out);
          });
          tl.fromTo("[data-progress]", { scaleX: 0 }, { scaleX: 1, ease: "none", duration: 1 }, 0);
          tl.set({}, {}, 1);
          return tl;
        };

        mm.add("(min-width: 768px)", () => {
          // two slots (left/right); phase 1 = weave, phase 2 = honeycomb core
          const tl = buildMacro([
            { in: 0.05, out: 0.5 }, // 0 climate (left)
            { in: 0.76 }, // 1 acoustic (right)
            { in: 0.66 }, // 2 ballistic (left)
            { in: 0.14, out: 0.5 }, // 3 featherlight (right)
          ]);
          return () => {
            tl.scrollTrigger?.kill(true);
            tl.kill();
          };
        });
        mm.add("(max-width: 767px)", () => {
          // single bottom panel, one callout at a time
          const tl = buildMacro([
            { in: 0.04, out: 0.26 },
            { in: 0.66, out: 0.82 },
            { in: 0.84 },
            { in: 0.28, out: 0.5 },
          ]);
          return () => {
            tl.scrollTrigger?.kill(true);
            tl.kill();
          };
        });

        gsap.to("[data-hero-content]", {
          opacity: 0,
          y: -60,
          ease: "none",
          scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom 35%", scrub: true },
        });

        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 48 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 1,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 88%", toggleActions: "play none none none" },
            },
          );
        });
      } else {
        ScrollTrigger.create({
          trigger: "#engineering",
          start: "top 55%",
          end: "bottom 55%",
          onEnter: setMode("macro"),
          onEnterBack: setMode("macro"),
          onLeave: setMode("collection"),
          onLeaveBack: setMode("hero"),
        });
      }

      ScrollTrigger.create({
        trigger: "#collection",
        start: "top 55%",
        end: "bottom 55%",
        onEnter: setMode("collection"),
        onEnterBack: setMode("collection"),
      });
      ScrollTrigger.create({
        trigger: "#consult",
        start: "top 60%",
        onEnter: setMode("consult"),
        onLeaveBack: setMode("collection"),
      });
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      ctx.revert();
      scene.macro = 0;
    };
  }, [rm]);

  return (
    <>
      <CanvasLayer />
      <Nav />
      <main className="relative z-10" style={{ touchAction: "pan-y" }}>
        <Hero />
        <Engineering />
        <Collection />
        <Consult />
      </main>
      <Hud />
      <QuoteDrawer />
      {webgl === "unsupported" && (
        <p
          role="status"
          className="fixed bottom-5 left-5 z-40 max-w-[300px] border border-gold/40 bg-obsidian/90 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.12em] text-alabaster"
        >
          {DICT[lang].fallback.note}
        </p>
      )}
    </>
  );
}
