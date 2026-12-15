"use client";

import { PRESET_IDS } from "@/lib/catalog";
import { DICT } from "@/lib/i18n";
import { openQuote, selectPreset, useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Collection() {
  const lang = useApp((s) => s.lang);
  const preset = useApp((s) => s.preset);
  const d = DICT[lang].collection;

  return (
    <section id="collection" className="relative px-5 pb-24 pt-28 md:px-14 md:pt-36">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/85 via-obsidian/20 to-obsidian/80 md:bg-gradient-to-r md:from-obsidian/90 md:via-obsidian/30 md:to-transparent" />

      <div className="relative max-w-[600px]">
        <header data-reveal>
          <p className="eyebrow mb-4">{d.eyebrow}</p>
          <h2 className="font-display text-[clamp(2.2rem,4.4vw,3.8rem)] font-light leading-[1.05]">{d.title}</h2>
          <p className="mt-5 text-[15px] leading-relaxed text-alabaster/70">{d.intro}</p>
        </header>

        {/* mobile: leave the door visible above the cards */}
        <div className="h-[40svh] md:hidden" style={{ touchAction: "pan-y" }} />

        <div className="mt-10 space-y-4">
          {PRESET_IDS.map((id) => {
            const m = d.models[id];
            const active = preset === id;
            return (
              <article
                key={id}
                data-reveal
                className={cn(
                  "glass relative p-5 transition-all duration-500 md:p-6",
                  active && "!border-gold shadow-[0_0_0_1px_rgba(200,169,106,0.55),0_30px_90px_-30px_rgba(200,169,106,0.35)]",
                )}
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-gold">{m.tag}</p>
                <h3 className="mt-3 font-display text-[1.9rem] leading-[1.05]">{m.name}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-alabaster/70">{m.desc}</p>
                <ul className="mt-4 flex flex-wrap gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-slate">
                  {m.specs.map((s) => (
                    <li key={s} className="border border-white/10 px-2.5 py-1">
                      {s}
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex gap-3">
                  <Button
                    variant={active ? "default" : "glass"}
                    size="sm"
                    className="flex-1"
                    onClick={() => selectPreset(id)}
                    aria-pressed={active}
                    data-testid={`preset-${id}`}
                  >
                    {active ? d.selected : d.select}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      selectPreset(id);
                      openQuote("quote");
                    }}
                  >
                    {d.quote}
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
