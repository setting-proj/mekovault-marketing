"use client";

/**
 * La verificación de acceso del portal, dibujada: es lo que ve cada persona al entrar a
 * Mekovault desde el 2026-12-06. Los cinco pasos son los que el portal comprueba de verdad; aquí
 * se marcan uno tras otro cuando la tarjeta entra en pantalla.
 */

import { Check, ShieldCheck } from "lucide-react";

import { Logo } from "@/components/Logo";
import { Reveal } from "@/components/Reveal";
import { useT } from "@/lib/i18n/I18nProvider";
import type { TranslationKey } from "@/lib/i18n/dictionaries";

const STEPS: TranslationKey[] = ["sec.gate.1", "sec.gate.2", "sec.gate.3", "sec.gate.4", "sec.gate.5"];

export function SecurityCheck() {
  const t = useT();
  return (
    <div className="mx-auto w-full max-w-[420px] rounded-2xl border border-[#dbeaf2] bg-white p-6 shadow-[0_18px_50px_-30px_rgba(3,4,94,0.35)]">
      <Logo />
      <p className="mt-5 flex items-center gap-2 text-[15px] font-extrabold text-[#03045e]">
        <ShieldCheck className="size-[18px] text-[#16a34a]" aria-hidden />
        {t("sec.gate.done")}
      </p>
      <ul className="mt-3 flex flex-col gap-2.5 rounded-xl border border-[#e8f1f6] bg-[#f7fbfd] p-4">
        {STEPS.map((key, i) => (
          <Reveal key={key} as="li" delay={i * 140} className="flex items-center gap-3 text-[14.5px] font-semibold text-[#03045e]">
            <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white">
              <Check className="size-3.5" strokeWidth={3} aria-hidden />
            </span>
            {t(key)}
          </Reveal>
        ))}
      </ul>
      <p className="mt-3 text-[12.5px] leading-relaxed text-[#5b7390]">{t("sec.gate.note")}</p>
    </div>
  );
}
