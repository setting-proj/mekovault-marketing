"use client";

/**
 * El menú lateral del portal, como quedó el 2026-12-06: ocho áreas y nada más. Lo usan las
 * pantallas dibujadas del sitio para que se vean igual que el producto.
 */

import { useT } from "@/lib/i18n/I18nProvider";
import type { TranslationKey } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/cn";

export type AreaKey = "home" | "requests" | "people" | "platforms" | "apps" | "purchases" | "log" | "settings";

const AREAS: Array<{ key: AreaKey; label: TranslationKey }> = [
  { key: "home", label: "panel.area.home" },
  { key: "requests", label: "panel.area.requests" },
  { key: "people", label: "panel.area.people" },
  { key: "platforms", label: "panel.area.platforms" },
  { key: "apps", label: "panel.area.apps" },
  { key: "purchases", label: "panel.area.purchases" },
  { key: "log", label: "panel.area.log" },
  { key: "settings", label: "panel.area.settings" },
];

export function AreaNav({ active, className }: { active: AreaKey; className?: string }) {
  const t = useT();
  return (
    <div className={cn("hidden w-[168px] shrink-0 flex-col gap-1 bg-[#03045e] p-3.5 text-[12.5px] font-semibold text-[#b9d7e6] lg:flex", className)} aria-hidden>
      {AREAS.map((a) => (
        <div key={a.key} className={cn("flex items-center gap-2.5 rounded-[7px] px-2.5 py-2 transition-colors duration-300", a.key === active && "bg-[#0b2a72] text-white")}>
          <span className={cn("size-1.5 shrink-0 rounded-full", a.key === active ? "bg-[#00b4d8]" : "bg-[#3d5a9a]")} />
          {t(a.label)}
        </div>
      ))}
    </div>
  );
}
