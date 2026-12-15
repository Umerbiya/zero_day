"use client";

import { useState, type FormEvent } from "react";
import { MessageCircle } from "lucide-react";
import { DICT } from "@/lib/i18n";
import { SITE } from "@/lib/site";
import { setState, useApp } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Errors = Partial<Record<"name" | "phone" | "project" | "city", string>>;

const PROJECTS = ["villa", "penthouse", "embassy", "commercial"] as const;
const CITIES = ["bole", "oldairport", "cmc", "other"] as const;

export function InquiryForm({ idPrefix = "f" }: { idPrefix?: string }) {
  const lang = useApp((s) => s.lang);
  const mode = useApp((s) => s.quoteMode);
  const presetId = useApp((s) => s.preset);
  const carbon = useApp((s) => s.carbon);
  const hardware = useApp((s) => s.hardware);
  const d = DICT[lang];
  const f = d.consult.form;

  const [v, setV] = useState({ name: "", phone: "", project: "", city: "", cityOther: "", dims: "", date: "", notes: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [waUrl, setWaUrl] = useState<string | null>(null);

  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }));
  const id = (k: string) => `${idPrefix}-${k}`;

  const modelName = d.collection.models[presetId].name;
  const configLine = `${modelName} · ${d.carbon[carbon].name} · ${d.hardware[hardware].name}`;

  function submit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {};
    if (v.name.trim().length < 2) next.name = f.errName;
    if (v.phone.replace(/\D/g, "").length < 9) next.phone = f.errPhone;
    if (!v.project) next.project = f.errProject;
    if (!v.city || (v.city === "other" && !v.cityOther.trim())) next.city = f.errCity;
    setErrors(next);
    if (Object.keys(next).length) return;

    const w = d.consult.wa;
    const city = v.city === "other" ? v.cityOther.trim() : f.cityOptions[v.city as (typeof CITIES)[number]];
    const lines = [
      mode === "visit" ? w.hello_visit : w.hello,
      "",
      `${w.name}: ${v.name.trim()}`,
      `${w.phone}: ${v.phone.trim()}`,
      `${w.project}: ${f.projectOptions[v.project as (typeof PROJECTS)[number]]}`,
      `${w.city}: ${city}`,
      v.dims.trim() && `${w.dims}: ${v.dims.trim()}`,
      `${w.model}: ${modelName}`,
      `${w.carbon}: ${d.carbon[carbon].name}`,
      `${w.hardware}: ${d.hardware[hardware].name}`,
      mode === "visit" && v.date && `${w.date}: ${v.date}`,
      v.notes.trim() && `${w.notes}: ${v.notes.trim()}`,
    ].filter(Boolean);
    const url = `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(lines.join("\n"))}`;
    setWaUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5" data-testid="inquiry-form">
      <div role="tablist" className="grid grid-cols-2 border border-white/10">
        {(["quote", "visit"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setState({ quoteMode: m })}
            className={cn(
              "px-3 py-3 text-[11px] uppercase tracking-[0.14em] transition-colors",
              mode === m ? "bg-gold text-obsidian" : "text-alabaster/70 hover:text-gold",
            )}
          >
            {f.mode[m]}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("name")}>{f.name}</Label>
          <Input id={id("name")} autoComplete="name" placeholder={f.namePh} value={v.name} onChange={set("name")} aria-invalid={!!errors.name} />
          {errors.name && <p className="text-xs text-red-300">{errors.name}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("phone")}>{f.phone}</Label>
          <Input id={id("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder={f.phonePh} value={v.phone} onChange={set("phone")} aria-invalid={!!errors.phone} />
          {errors.phone && <p className="text-xs text-red-300">{errors.phone}</p>}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("project")}>{f.project}</Label>
          <Select id={id("project")} value={v.project} onChange={set("project")} aria-invalid={!!errors.project}>
            <option value="">{f.select}</option>
            {PROJECTS.map((p) => (
              <option key={p} value={p}>
                {f.projectOptions[p]}
              </option>
            ))}
          </Select>
          {errors.project && <p className="text-xs text-red-300">{errors.project}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("city")}>{f.city}</Label>
          <Select id={id("city")} value={v.city} onChange={set("city")} aria-invalid={!!errors.city}>
            <option value="">{f.select}</option>
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {f.cityOptions[c]}
              </option>
            ))}
          </Select>
          {errors.city && <p className="text-xs text-red-300">{errors.city}</p>}
        </div>
      </div>

      {v.city === "other" && (
        <div className="space-y-2">
          <Label htmlFor={id("other")}>{f.cityOther}</Label>
          <Input id={id("other")} placeholder={f.cityOtherPh} value={v.cityOther} onChange={set("cityOther")} />
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("dims")}>{f.dims}</Label>
          <Input id={id("dims")} placeholder={f.dimsPh} value={v.dims} onChange={set("dims")} />
        </div>
        {mode === "visit" && (
          <div className="space-y-2">
            <Label htmlFor={id("date")}>{f.date}</Label>
            <Input id={id("date")} type="date" value={v.date} onChange={set("date")} className="[color-scheme:dark]" />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label>{f.config}</Label>
        <div className="border border-gold/30 bg-gold/[0.06] px-4 py-3" data-testid="config-summary">
          <p className="text-[14px] leading-snug text-alabaster">{configLine}</p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-gold">{f.configNote}</p>
          <a
            href="#hero"
            onClick={() => setState({ quoteOpen: false, hudExpanded: true })}
            className="mt-2 inline-block text-xs text-alabaster/70 underline underline-offset-4 hover:text-gold"
          >
            {f.edit}
          </a>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor={id("notes")}>{f.notes}</Label>
        <Textarea id={id("notes")} placeholder={f.notesPh} value={v.notes} onChange={set("notes")} />
      </div>

      <Button type="submit" size="lg" className="w-full">
        <MessageCircle />
        {mode === "visit" ? f.submitVisit : f.submitQuote}
      </Button>
      <p className="text-xs leading-relaxed text-slate">{f.privacy}</p>

      {waUrl && (
        <div role="status" className="border border-gold/40 bg-gold/10 p-4 text-sm text-alabaster">
          <p>{f.sent}</p>
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-gold underline underline-offset-4">
            {f.retry}
          </a>
        </div>
      )}
    </form>
  );
}
