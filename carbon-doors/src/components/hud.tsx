"use client";

import { DoorClosed, DoorOpen, ChevronDown, SlidersHorizontal } from "lucide-react";
import { CARBON_IDS, CARBON_SWATCH, HARDWARE_IDS, HARDWARE_SWATCH } from "@/lib/catalog";
import { DICT } from "@/lib/i18n";
import { openQuote, setState, useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Glassmorphic configurator HUD — reads and writes the same store the R3F scene renders from. */
export function Hud() {
  const lang = useApp((s) => s.lang);
  const open = useApp((s) => s.open);
  const carbon = useApp((s) => s.carbon);
  const hardware = useApp((s) => s.hardware);
  const preset = useApp((s) => s.preset);
  const mode = useApp((s) => s.mode);
  const expanded = useApp((s) => s.hudExpanded);
  const pulse = useApp((s) => s.hudPulse);
  const webgl = useApp((s) => s.webgl);
  const d = DICT[lang];

  const visible = mode === "hero" || mode === "collection";
  const has3d = webgl !== "unsupported";

  return (
    <aside
      data-hud
      aria-label={d.hud.title}
      aria-hidden={!visible}
      className={cn(
        "fixed inset-x-3 bottom-3 z-40 transition-all duration-500 landscape:inset-x-auto landscape:bottom-6 landscape:right-6 landscape:w-[348px]",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      <div key={pulse} className={cn("glass p-4 landscape:p-5", pulse > 0 && "pulse-ring")}>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="eyebrow whitespace-nowrap text-[10px] tracking-[0.2em]">{d.hud.title}</p>
            <p className="mt-1 hidden text-xs text-slate landscape:block">{d.hud.hint}</p>
          </div>
          <div className="flex items-center gap-2">
            {has3d && (
            <Button
              variant="glass"
              size="sm"
              onClick={() => setState({ open: !open })}
              aria-pressed={open}
              data-testid="toggle-door"
            >
              {open ? <DoorClosed /> : <DoorOpen />}
              <span>{open ? d.hud.close : d.hud.open}</span>
            </Button>
            )}
            <button
              type="button"
              className="inline-flex size-9 items-center justify-center border border-white/10 text-alabaster/80 hover:border-gold hover:text-gold landscape:hidden"
              aria-expanded={expanded}
              aria-label={expanded ? d.hud.collapse : d.hud.expand}
              onClick={() => setState({ hudExpanded: !expanded })}
            >
              {expanded ? <ChevronDown className="size-4" /> : <SlidersHorizontal className="size-4" />}
            </button>
          </div>
        </div>

        <div className={cn("mt-4 space-y-4", expanded ? "block" : "hidden landscape:block")}>
          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-slate">
            <span>{d.hud.model}</span>
            <span className="text-alabaster">{d.collection.models[preset].name}</span>
          </div>

          <fieldset>
            <legend className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-slate">{d.hud.carbon}</legend>
            <div role="radiogroup" aria-label={d.hud.carbon} className="grid grid-cols-3 gap-2">
              {CARBON_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={carbon === id}
                  onClick={() => setState({ carbon: id })}
                  className={cn(
                    "flex flex-col items-center gap-2 border px-1 py-2.5 text-center text-[11px] leading-tight transition-colors",
                    carbon === id ? "border-gold bg-gold/10 text-alabaster" : "border-white/10 text-slate hover:border-gold/50",
                  )}
                >
                  <span className="size-6 rounded-full border border-white/15" style={{ background: CARBON_SWATCH[id] }} />
                  {d.carbon[id].short}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-slate">{d.carbon[carbon].name}</p>
          </fieldset>

          <fieldset>
            <legend className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-slate">{d.hud.hardware}</legend>
            <div role="radiogroup" aria-label={d.hud.hardware} className="grid grid-cols-3 gap-2">
              {HARDWARE_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={hardware === id}
                  onClick={() => setState({ hardware: id })}
                  className={cn(
                    "flex flex-col items-center gap-2 border px-1 py-2.5 text-center text-[11px] leading-tight transition-colors",
                    hardware === id ? "border-gold bg-gold/10 text-alabaster" : "border-white/10 text-slate hover:border-gold/50",
                  )}
                >
                  <span
                    className="size-6 rounded-full border border-white/20"
                    style={{ background: `radial-gradient(circle at 30% 30%, #fff8, ${HARDWARE_SWATCH[id]} 55%)` }}
                  />
                  {d.hardware[id].short}
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-slate">{d.hardware[hardware].name}</p>
          </fieldset>

          <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-slate">
            <span>{open ? d.hud.openState : d.hud.closedState}</span>
          </div>

          <Button className="w-full" size="sm" onClick={() => openQuote("quote")}>
            {d.hud.quote}
          </Button>
        </div>
      </div>
    </aside>
  );
}
