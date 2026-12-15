"use client";

import { DICT } from "@/lib/i18n";
import { setState, useApp } from "@/lib/store";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { InquiryForm } from "@/components/inquiry-form";

export function QuoteDrawer() {
  const lang = useApp((s) => s.lang);
  const open = useApp((s) => s.quoteOpen);
  const mode = useApp((s) => s.quoteMode);
  const d = DICT[lang].consult.drawer;
  return (
    <Sheet open={open} onOpenChange={(o) => setState({ quoteOpen: o })}>
      <SheetContent closeLabel={DICT[lang].nav.close} data-no-door>
        <SheetHeader>
          <p className="eyebrow">{DICT[lang].consult.eyebrow}</p>
          <SheetTitle>{d.title[mode]}</SheetTitle>
          <SheetDescription>{d.desc}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto p-6 pb-10">{open && <InquiryForm idPrefix="drawer" />}</div>
      </SheetContent>
    </Sheet>
  );
}
