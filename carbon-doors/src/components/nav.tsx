"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { DICT } from "@/lib/i18n";
import { openQuote, setState, useApp } from "@/lib/store";
import { SITE } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Nav() {
  const lang = useApp((s) => s.lang);
  const d = DICT[lang];
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links = [
    { href: "#engineering", label: d.nav.engineering },
    { href: "#collection", label: d.nav.collection },
    { href: "#consult", label: d.nav.consult },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          "pointer-events-none absolute inset-0 transition-all duration-500",
          scrolled
            ? "border-b border-white/5 bg-obsidian/75 backdrop-blur-xl"
            : "bg-gradient-to-b from-obsidian/90 via-obsidian/50 to-transparent",
        )}
      />
      <nav className="relative mx-auto flex h-[72px] max-w-[1600px] items-center justify-between px-5 md:px-12" aria-label="Primary">
        <a href="#hero" className="flex items-baseline gap-3" aria-label={SITE.brand}>
          <span className="font-display text-2xl tracking-[0.32em] text-alabaster">{SITE.brand}</span>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.24em] text-gold lg:inline">{d.brand.tagline}</span>
        </a>

        <ul className="hidden items-center gap-9 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="text-[12px] uppercase tracking-[0.18em] text-alabaster/75 transition-colors hover:text-gold"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <div role="group" aria-label={d.nav.lang} className="flex items-center font-mono text-[12px] tracking-[0.12em]">
            <button
              type="button"
              onClick={() => setState({ lang: "en" })}
              aria-pressed={lang === "en"}
              className={cn("px-1.5 py-1 transition-colors", lang === "en" ? "text-gold" : "text-slate hover:text-alabaster")}
            >
              EN
            </button>
            <span aria-hidden className="text-white/20">
              |
            </span>
            <button
              type="button"
              onClick={() => setState({ lang: "am" })}
              aria-pressed={lang === "am"}
              lang="am"
              className={cn("px-1.5 py-1 transition-colors", lang === "am" ? "text-gold" : "text-slate hover:text-alabaster")}
            >
              አማ
            </button>
          </div>
          <Button variant="outline" size="sm" className="hidden md:inline-flex" onClick={() => openQuote("quote")}>
            {d.nav.quote}
          </Button>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center border border-white/10 text-alabaster md:hidden"
            aria-expanded={menu}
            aria-label={menu ? d.nav.close : d.nav.menu}
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </nav>

      {menu && (
        <div className="glass relative mx-3 p-5 md:hidden">
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setMenu(false)}
                  className="block border-b border-white/5 py-3 text-sm uppercase tracking-[0.18em] text-alabaster/90"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <Button
            className="mt-4 w-full"
            size="sm"
            onClick={() => {
              setMenu(false);
              openQuote("quote");
            }}
          >
            {d.nav.quote}
          </Button>
        </div>
      )}
    </header>
  );
}
