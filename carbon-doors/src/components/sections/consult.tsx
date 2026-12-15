"use client";

import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { DICT } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { InquiryForm } from "@/components/inquiry-form";

export function Consult() {
  const lang = useApp((s) => s.lang);
  const d = DICT[lang];
  const c = d.consult;
  const wa = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(c.wa.hello)}`;

  return (
    <section id="consult" className="relative px-5 pb-10 pt-28 md:px-14 md:pt-40">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,transparent,rgba(10,10,12,0.86)_260px,#0a0a0c)]" />
      <div className="relative mx-auto grid max-w-[1400px] gap-12 lg:grid-cols-[1fr_minmax(0,620px)] lg:gap-20">
        <div data-reveal className="flex flex-col justify-center">
          <p className="eyebrow mb-4">{c.eyebrow}</p>
          <h2 className="font-display text-[clamp(2.4rem,5vw,4.6rem)] font-light leading-[1.02]">{c.title}</h2>
          <p className="mt-5 max-w-[480px] text-[15px] leading-relaxed text-alabaster/70">{c.intro}</p>

          <div className="glass mt-10 max-w-[480px] p-6">
            <p className="font-display text-2xl">{c.showroomTitle}</p>
            <ul className="mt-4 space-y-3 text-sm text-alabaster/80">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
                <span>
                  {SITE.showroomArea}
                  <span className="mt-1 block text-slate">{c.showroomBody}</span>
                </span>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-gold" />
                <span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate">{c.hoursLabel} · </span>
                  {SITE.hours[lang]}
                </span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold" />
                <a href={`tel:+${SITE.whatsapp}`} className="hover:text-gold">
                  {SITE.phoneDisplay}
                </a>
              </li>
            </ul>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="sm" className="flex-1">
                <a href={wa} target="_blank" rel="noopener noreferrer" data-testid="whatsapp-direct">
                  <MessageCircle />
                  {c.whatsapp}
                </a>
              </Button>
              <Button asChild size="sm" variant="outline" className="flex-1">
                <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer">
                  <MapPin />
                  {c.directions}
                </a>
              </Button>
            </div>
          </div>
        </div>

        <div data-reveal className="glass p-6 md:p-9">
          <InquiryForm idPrefix="section" />
        </div>
      </div>

      <footer className="relative mx-auto mt-24 flex max-w-[1400px] flex-col gap-2 border-t border-white/10 pt-8 pb-28 font-mono text-[11px] uppercase tracking-[0.16em] text-slate md:flex-row md:justify-between md:pb-8">
        <span>
          © {SITE.brand} · {d.footer.rights}
        </span>
        <span>{d.footer.line}</span>
      </footer>
    </section>
  );
}
