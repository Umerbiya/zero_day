"use client";

import { ArrowDown } from "lucide-react";
import { DICT } from "@/lib/i18n";
import { openQuote, getState, setState, useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";

export function Hero() {
  const lang = useApp((s) => s.lang);
  const d = DICT[lang].hero;

  const configure = () => {
    setState({ hudExpanded: true, hudPulse: getState().hudPulse + 1 });
  };

  return (
    <section
      id="hero"
      className="relative flex min-h-[100svh] items-end px-5 pb-32 pt-24 landscape:items-center landscape:px-14 landscape:pb-16"
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/60 to-transparent landscape:bg-gradient-to-r landscape:from-obsidian/90 landscape:via-obsidian/45 landscape:to-transparent" />
      <div data-hero-content className="relative flex w-full min-w-0 max-w-[680px] flex-col">
        {/* mobile: leave the top of the screen free so the 3D door reads above the copy */}
        <div className="h-[29svh] landscape:hidden" style={{ touchAction: "pan-y" }} />
        <p className="eyebrow mb-3 text-[9px] tracking-[0.18em] landscape:mb-6 landscape:text-[11px] landscape:tracking-[0.28em]">{d.eyebrow}</p>
        <h1 className="hero-h1 font-display text-[clamp(1.95rem,6.4vw,5.9rem)] font-light leading-[0.98] text-alabaster">
          {d.h1a}
          <span className="mt-2 block italic text-gold">{d.h1b}</span>
        </h1>
        <p className="order-4 mt-6 max-w-[560px] text-[14px] leading-relaxed text-alabaster/75 landscape:order-3 landscape:mt-7 landscape:text-[17px]">
          {d.sub}
        </p>
        <div className="order-3 mt-5 flex flex-col gap-2.5 sm:flex-row landscape:order-4 landscape:mt-9 landscape:gap-3">
          <Button
            size="lg"
            className="h-auto min-h-11 whitespace-normal py-2.5 text-center landscape:min-h-14 landscape:py-3"
            onClick={configure}
            data-testid="cta-configure"
          >
            {d.cta1}
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-auto min-h-11 whitespace-normal py-2.5 text-center landscape:min-h-14 landscape:py-3"
            onClick={() => openQuote("visit")}
            data-testid="cta-visit"
          >
            {d.cta2}
          </Button>
        </div>
        <ul className="order-5 mt-9 hidden flex-wrap gap-x-7 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-slate landscape:flex">
          {d.chips.map((c) => (
            <li key={c} className="flex items-center gap-2">
              <span className="size-1 rounded-full bg-gold" />
              {c}
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute bottom-7 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-slate landscape:flex">
        {d.scroll}
        <ArrowDown className="size-3.5 animate-bounce text-gold" />
      </div>
    </section>
  );
}
