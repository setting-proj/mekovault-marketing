"use client";

/**
 * La imagen del inicio: el producto trabajando, no una pantalla fija (Jorge 2026-12-07,
 * «sorpréndeme»). Tres momentos que se suceden solos y explican el titular «tus licencias se
 * administran solas»: alguien entra, alguien sale, y la IA encuentra lo que se paga y nadie usa.
 *
 * En cada momento los pasos aparecen de a uno, con la forma en que Mekovault los hace
 * (automática o con encargado), igual que en el portal. Son datos de ejemplo y lo dice.
 *
 * - La primera imagen ya viene completa: sin JavaScript, o antes de que cargue, se ve el primer
 *   momento entero y nada salta.
 * - Se detiene al pasar el cursor o al enfocar, y con «reducir movimiento» no avanza sola.
 * - Las pestañas son botones: se puede elegir el momento.
 */

import { useEffect, useRef, useState } from "react";
import { Check, Sparkles } from "lucide-react";

import { useT } from "@/lib/i18n/I18nProvider";
import type { TranslationKey } from "@/lib/i18n/dictionaries";
import { cn } from "@/lib/cn";

import { AreaNav, type AreaKey } from "./panels/AreaNav";
import { StatusPill, WindowFrame, type PillTone } from "./panels/shared";

interface Row {
  text: TranslationKey;
  tag: TranslationKey;
  tone: PillTone;
}
interface Scene {
  id: "s1" | "s2" | "s3";
  area: AreaKey;
  tab: TranslationKey;
  kind: TranslationKey;
  title: TranslationKey;
  sum: TranslationKey;
  rows: Row[];
}

const SCENES: Scene[] = [
  {
    id: "s1",
    area: "people",
    tab: "demo.s1.tab",
    kind: "demo.s1.kind",
    title: "demo.s1.title",
    sum: "demo.s1.sum",
    rows: [
      { text: "demo.s1.r1", tag: "demo.mode.auto", tone: "green" },
      { text: "demo.s1.r2", tag: "demo.mode.auto", tone: "green" },
      { text: "demo.s1.r3", tag: "demo.mode.owner", tone: "blue" },
      { text: "demo.s1.r4", tag: "demo.mode.auto", tone: "green" },
    ],
  },
  {
    id: "s2",
    area: "requests",
    tab: "demo.s2.tab",
    kind: "demo.s2.kind",
    title: "demo.s2.title",
    sum: "demo.s2.sum",
    rows: [
      { text: "demo.s2.r1", tag: "demo.mode.auto", tone: "green" },
      { text: "demo.s2.r2", tag: "demo.mode.auto", tone: "green" },
      { text: "demo.s2.r3", tag: "demo.mode.owner", tone: "blue" },
      { text: "demo.s2.r4", tag: "demo.tag.saving", tone: "green" },
    ],
  },
  {
    id: "s3",
    area: "apps",
    tab: "demo.s3.tab",
    kind: "demo.s3.kind",
    title: "demo.s3.title",
    sum: "demo.s3.sum",
    rows: [
      { text: "demo.s3.r1", tag: "demo.tag.ai", tone: "blue" },
      { text: "demo.s3.r2", tag: "demo.tag.mail", tone: "gray" },
      { text: "demo.s3.r3", tag: "demo.tag.unused", tone: "orange" },
      { text: "demo.s3.r4", tag: "demo.tag.saving", tone: "green" },
    ],
  },
];

/** Cada cuánto aparece un paso y cuánto se queda el momento completo antes de pasar al siguiente. */
const STEP_MS = 850;
const HOLD_MS = 2600;
const TICK_MS = 100;

export function HeroDemo() {
  const t = useT();
  const [scene, setScene] = useState(0);
  // El primer momento parte completo; los siguientes se van armando.
  const [elapsed, setElapsed] = useState(SCENES[0]!.rows.length * STEP_MS);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  const box = useRef<HTMLDivElement | null>(null);

  const current = SCENES[scene]!;
  const total = current.rows.length * STEP_MS + HOLD_MS;

  useEffect(() => {
    setStill(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
  }, []);

  useEffect(() => {
    if (paused || still) return;
    const timer = setInterval(() => {
      // Fuera de pantalla no avanza: no gasta ni distrae.
      const rect = box.current?.getBoundingClientRect();
      if (rect && (rect.bottom < 0 || rect.top > window.innerHeight)) return;
      setElapsed((ms) => ms + TICK_MS);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [paused, still]);

  useEffect(() => {
    if (elapsed < total) return;
    setScene((n) => (n + 1) % SCENES.length);
    setElapsed(0);
  }, [elapsed, total]);

  const shown = still ? current.rows.length : Math.min(current.rows.length, Math.floor(elapsed / STEP_MS) + 1);
  const complete = still || elapsed >= current.rows.length * STEP_MS;

  function pick(index: number) {
    setScene(index);
    setElapsed(still ? 0 : SCENES[index]!.rows.length * STEP_MS);
  }

  return (
    <div
      ref={box}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div className="mb-3 grid grid-cols-3 gap-2" role="tablist" aria-label={t("demo.tabs.aria")}>
        {SCENES.map((s, i) => {
          const on = i === scene;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => pick(i)}
              className={cn(
                "relative overflow-hidden rounded-[10px] border px-3 py-2.5 text-left text-[13px] font-bold leading-tight transition-colors sm:text-[14px]",
                on ? "border-[#03045e] bg-[#03045e] text-white" : "border-[#c9dde8] bg-white text-[#33507a] hover:border-[#0077b6] hover:text-[#03045e]",
              )}
            >
              <span className="block text-[11px] font-semibold opacity-70">{i + 1}</span>
              {t(s.tab)}
              {on && !still && (
                <span className="absolute inset-x-0 bottom-0 h-[3px] bg-white/15" aria-hidden>
                  <span className="block h-full bg-[#00b4d8] transition-[width] duration-100 ease-linear" style={{ width: `${Math.min(100, (elapsed / total) * 100)}%` }} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <WindowFrame url={t("demo.url")}>
        <div className="flex">
          <AreaNav active={current.area} />
          {/* Los tres momentos ocupan la misma celda: la ventana mide siempre lo del más alto y
              nada de lo que viene debajo se mueve al cambiar de momento, en cualquier ancho. */}
          <div className="grid min-w-0 flex-1 bg-[#f7fbfd]">
            {SCENES.map((s, index) => {
              const on = index === scene;
              return (
                <div
                  key={s.id}
                  role="tabpanel"
                  aria-label={t(s.tab)}
                  aria-hidden={!on}
                  className={cn("col-start-1 row-start-1 flex min-w-0 flex-col gap-4 p-4 sm:p-5", !on && "invisible")}
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e0f2fe] px-2.5 py-1 text-[11px] font-bold uppercase tracking-[0.06em] text-[#075985]">
                      {s.id === "s3" && <Sparkles className="size-3" aria-hidden />}
                      {t(s.kind)}
                    </span>
                    <p className="mt-2 text-[19px] font-extrabold leading-tight tracking-[-0.01em] text-[#03045e] sm:text-[21px]">{t(s.title)}</p>
                  </div>

                  <ul className="flex flex-col gap-2">
                    {s.rows.map((row, i) => {
                      const visible = on && i < shown;
                      return (
                        <li
                          key={row.text}
                          className={cn(
                            "flex items-center gap-3 rounded-[10px] border border-[#dbeaf2] bg-white px-3.5 py-3 transition-all duration-500",
                            visible ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
                          )}
                        >
                          <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white">
                            <Check className="size-3.5" strokeWidth={3} aria-hidden />
                          </span>
                          <span className="min-w-0 flex-1 text-[14px] font-semibold leading-snug text-[#03045e]">{t(row.text)}</span>
                          <StatusPill tone={row.tone} className="hidden shrink-0 sm:inline-block">
                            {t(row.tag)}
                          </StatusPill>
                        </li>
                      );
                    })}
                  </ul>

                  <div
                    className={cn(
                      "mt-auto flex flex-wrap items-center gap-3 rounded-[10px] bg-[#03045e] px-4 py-3 text-[13.5px] font-semibold text-white transition-opacity duration-500",
                      on && complete ? "opacity-100" : "opacity-0",
                    )}
                  >
                    <span className="min-w-0 flex-1">{t(s.sum)}</span>
                    {s.id === "s3" && <span className="rounded-md bg-[#00b4d8] px-3 py-1.5 text-[12.5px] font-extrabold text-[#03045e]">{t("demo.s3.cta")}</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </WindowFrame>
      <p className="mt-2 pl-1 text-xs font-semibold text-[#5b7390]">{t("demo.example")}</p>
    </div>
  );
}
