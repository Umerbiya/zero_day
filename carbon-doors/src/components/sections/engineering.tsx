"use client";

import { DICT } from "@/lib/i18n";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

/** slot: which side the callout sits on (desktop) — phase 1 + 2 share a slot and cross-fade. */
const SLOT = ["left", "right", "left", "right"] as const;

export function Engineering() {
  const lang = useApp((s) => s.lang);
  const rm = useApp((s) => s.reducedMotion);
  const d = DICT[lang].macro;

  return (
    <section
      id="engineering"
      data-pin={!rm}
      className={cn("relative px-5 md:px-14", rm ? "py-28" : "h-[100svh] overflow-hidden")}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/80 via-obsidian/10 to-obsidian/75" />
      <header className={cn("relative z-10 mx-auto max-w-[760px] text-center", rm ? "" : "pt-24 md:pt-28")}>
        <p className="eyebrow mb-4">{d.eyebrow}</p>
        <h2 className="font-display text-[clamp(2.2rem,4.6vw,4rem)] font-light leading-[1.05]">{d.title}</h2>
        <p className="mx-auto mt-4 max-w-[480px] text-sm text-alabaster/65">{d.sub}</p>
      </header>

      <div className={cn(rm ? "relative mx-auto mt-14 grid max-w-[1000px] gap-5 md:grid-cols-2" : "")}>
        {d.callouts.map((c, i) => (
          <article
            key={c.tag}
            data-callout={i}
            data-slot={SLOT[i]}
            className={cn(
              "glass z-10 p-6",
              rm
                ? "relative"
                : "absolute inset-x-4 bottom-6 md:inset-x-auto md:bottom-auto md:top-[34%] md:w-[340px]",
              !rm && SLOT[i] === "left" && "md:left-14",
              !rm && SLOT[i] === "right" && "md:right-14",
            )}
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-gold">{c.tag}</p>
            <h3 className="mt-3 font-display text-[1.7rem] leading-tight text-alabaster">{c.title}</h3>
            <p className="mt-3 text-[14px] leading-relaxed text-alabaster/72">{c.body}</p>
            <p className="mt-4 border-t border-gold/20 pt-3 font-mono text-[10px] uppercase tracking-[0.2em] text-slate">
              {c.metric}
            </p>
            {!rm && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-8 hidden h-px w-24 bg-gradient-to-r from-gold/80 to-transparent md:block",
                  SLOT[i] === "left" ? "left-full" : "right-full rotate-180",
                )}
              />
            )}
          </article>
        ))}
      </div>

      <p
        className={cn(
          "z-10 font-mono text-[10px] uppercase tracking-[0.16em] text-slate/80",
          rm ? "relative mx-auto mt-8 max-w-[1000px]" : "absolute inset-x-5 bottom-2 hidden text-center md:block",
        )}
      >
        {d.note}
      </p>
      {!rm && (
        <div className="absolute inset-x-0 bottom-0 z-10 h-px bg-white/10">
          <div data-progress className="h-full origin-left scale-x-0 bg-gold" />
        </div>
      )}
    </section>
  );
}
