"use client";

/**
 * LeakCalculator: calculadora de la fuga anual en licencias.
 *
 * Datos: personas, rotación anual estimada (%) y la lista de licencias que paga la empresa
 * (Jorge 2026-12-07: Claude, Slack, HubSpot y otras, cada una con una casilla para quitarla).
 * Cada licencia trae una cantidad y un precio de referencia que se pueden cambiar.
 *
 * Supuestos, declarados en pantalla: una cuenta olvidada se sigue pagando MONTHS_UNNOTICED
 * meses en promedio antes de que alguien la cierre, y la rotación es pareja en todas las
 * plataformas.
 *
 *   fuga anual = rotación × meses sin cerrar × Σ (licencias × precio mensual) de las marcadas
 */

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Share2 } from "lucide-react";

import { LinkButton } from "@/components/Button";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { localizePath } from "@/lib/i18n/routing";
import { cn } from "@/lib/cn";

const MONTHS_UNNOTICED = 6;

interface Tool {
  id: string;
  /** Nombre propio de la plataforma; `null` es la fila libre «Otra plataforma». */
  name: string | null;
  /** Parte de la empresa que suele tener esta licencia: de ahí sale la cantidad inicial. */
  share: number;
  /** Precio de lista de referencia, en dólares por persona al mes. */
  price: number;
  /** Si parte marcada. */
  on: boolean;
}

const TOOLS: Tool[] = [
  { id: "gw", name: "Google Workspace", share: 1, price: 14, on: true },
  { id: "slack", name: "Slack", share: 1, price: 9, on: true },
  { id: "claude", name: "Claude", share: 0.3, price: 25, on: true },
  { id: "hubspot", name: "HubSpot", share: 0.15, price: 20, on: true },
  { id: "zoom", name: "Zoom", share: 0.3, price: 16, on: true },
  { id: "notion", name: "Notion", share: 0.4, price: 12, on: false },
  { id: "figma", name: "Figma", share: 0.1, price: 20, on: false },
  { id: "canva", name: "Canva", share: 0.2, price: 10, on: false },
  { id: "adobe", name: "Adobe Creative Cloud", share: 0.1, price: 90, on: false },
  { id: "other", name: null, share: 0.1, price: 15, on: false },
];

const COUNT_MAX = 5000;
const PRICE_MAX = 500;

type Flags = Record<string, boolean>;
type Numbers = Record<string, number>;

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(v) ? Math.round(v) : min));
const suggested = (tool: Tool, people: number) => Math.max(1, Math.round(people * tool.share));

export function LeakCalculator() {
  const { t, locale } = useI18n();
  const [people, setPeople] = useState(120);
  const [turnover, setTurnover] = useState(20);
  const [on, setOn] = useState<Flags>(() => Object.fromEntries(TOOLS.map((x) => [x.id, x.on])));
  // Solo las cantidades que la persona escribió: las demás siguen al número de personas.
  const [counts, setCounts] = useState<Numbers>({});
  const [prices, setPrices] = useState<Numbers>(() => Object.fromEntries(TOOLS.map((x) => [x.id, x.price])));
  const [shared, setShared] = useState<"idle" | "copied" | "failed">("idle");

  // Valores compartidos por enlace, solo en el navegador:
  //   ?p=personas&t=rotación&l=gw.120.14-slack.120.9   (plataforma.licencias.precio)
  // Con `l`, quedan marcadas solo las plataformas que vienen en el enlace.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const num = (k: string, min: number, max: number) => {
      const v = Number(q.get(k));
      return q.has(k) && Number.isFinite(v) && v >= min && v <= max ? v : null;
    };
    const p = num("p", 10, 1000);
    const tv = num("t", 0, 60);
    if (p !== null) setPeople(p);
    if (tv !== null) setTurnover(tv);
    const list = q.get("l");
    if (list === null) return;
    const nextOn: Flags = Object.fromEntries(TOOLS.map((x) => [x.id, false]));
    const nextCounts: Numbers = {};
    const nextPrices: Numbers = Object.fromEntries(TOOLS.map((x) => [x.id, x.price]));
    for (const part of list.split("-")) {
      const [id, c, pr] = part.split(".");
      if (!id || !(id in nextOn)) continue;
      const count = Number(c);
      const price = Number(pr);
      if (!Number.isFinite(count) || !Number.isFinite(price)) continue;
      nextOn[id] = true;
      nextCounts[id] = clamp(count, 1, COUNT_MAX);
      nextPrices[id] = clamp(price, 1, PRICE_MAX);
    }
    setOn(nextOn);
    setCounts(nextCounts);
    setPrices(nextPrices);
  }, []);

  const rows = useMemo(
    () =>
      TOOLS.map((tool) => ({
        tool,
        name: tool.name ?? t("calc.tools.other"),
        on: on[tool.id] ?? false,
        count: counts[tool.id] ?? suggested(tool, people),
        price: prices[tool.id] ?? tool.price,
      })),
    [on, counts, prices, people, t],
  );

  const { leavers, annual, monthly, spend, licenses } = useMemo(() => {
    const active = rows.filter((r) => r.on);
    const spend = active.reduce((sum, r) => sum + r.count * r.price, 0);
    const licenses = active.reduce((sum, r) => sum + r.count, 0);
    const annual = Math.round((spend * turnover * MONTHS_UNNOTICED) / 100);
    return { leavers: Math.round((people * turnover) / 100), annual, monthly: annual / 12, spend, licenses };
  }, [rows, people, turnover]);

  async function share() {
    const list = rows
      .filter((r) => r.on)
      .map((r) => `${r.tool.id}.${r.count}.${r.price}`)
      .join("-");
    const url = `${window.location.origin}${localizePath(locale, "/calculadora-licencias")}?p=${people}&t=${turnover}&l=${list}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: t("calc.title"), url });
      } else {
        await navigator.clipboard.writeText(url);
      }
      setShared("copied");
    } catch {
      setShared("failed");
    }
    window.setTimeout(() => setShared("idle"), 4000);
  }

  const money = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
      }),
    [locale],
  );

  const numberInput =
    "h-9 w-full rounded-md border border-[#c9dde8] bg-white px-2 text-right text-sm font-semibold tabular-nums outline-none focus:border-[#0077b6] focus:ring-2 focus:ring-[#0077b6]/25 disabled:bg-[#f1f6f9] disabled:text-[#8aa0b8]";

  return (
    <div className="rounded-[12px] border border-[#c9dde8] bg-white p-6 sm:p-8">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <div className="min-w-0 space-y-6">
          <Field
            id="calc-people"
            label={t("calc.people")}
            value={people}
            min={10}
            max={1000}
            step={5}
            onChange={setPeople}
          />
          <Field
            id="calc-turnover"
            label={t("calc.turnover")}
            hint={t("calc.turnover.hint")}
            value={turnover}
            min={0}
            max={60}
            step={1}
            suffix="%"
            onChange={setTurnover}
          />

          <fieldset className="min-w-0">
            <legend className="text-sm font-bold text-[#03045e]">{t("calc.tools.title")}</legend>
            <p className="mt-1 text-xs text-[#5b7390]">{t("calc.tools.hint")}</p>
            <div className="mt-3 grid grid-cols-[minmax(0,1fr)_72px_72px] items-center gap-x-2 gap-y-2 sm:grid-cols-[minmax(0,1fr)_88px_88px]">
              <span aria-hidden />
              <span className="text-right text-[11px] font-bold uppercase tracking-[0.04em] text-[#5b7390]" aria-hidden>
                {t("calc.tools.col.count")}
              </span>
              <span className="text-right text-[11px] font-bold uppercase tracking-[0.04em] text-[#5b7390]" aria-hidden>
                {t("calc.tools.col.price")}
              </span>
              {rows.map((r) => (
                <ToolRow
                  key={r.tool.id}
                  id={r.tool.id}
                  name={r.name}
                  on={r.on}
                  count={r.count}
                  price={r.price}
                  inputClass={numberInput}
                  countLabel={t("calc.tools.aria.count", { name: r.name })}
                  priceLabel={t("calc.tools.aria.price", { name: r.name })}
                  onToggle={(v) => setOn((prev) => ({ ...prev, [r.tool.id]: v }))}
                  onCount={(v) => setCounts((prev) => ({ ...prev, [r.tool.id]: clamp(v, 1, COUNT_MAX) }))}
                  onPrice={(v) => setPrices((prev) => ({ ...prev, [r.tool.id]: clamp(v, 1, PRICE_MAX) }))}
                />
              ))}
            </div>
          </fieldset>
        </div>

        <div className="rounded-[12px] border border-[#dbeaf2] bg-[#f7fbfd] p-6 sm:p-8 lg:sticky lg:top-24">
          <p className="text-sm font-bold text-[#0077b6]">
            {t("calc.leavers", { n: leavers })}
          </p>
          <p className="mt-4 text-sm font-semibold text-[#5b7390]">{t("calc.result.label")}</p>
          <p
            aria-live="polite"
            className="mt-1 text-4xl font-extrabold tabular-nums tracking-[-0.03em] text-[#03045e] sm:text-5xl"
          >
            {money.format(annual)}
          </p>
          <p className="mt-2 text-sm font-semibold text-[#33507a]">
            {licenses > 0 ? t("calc.result.monthly", { v: money.format(monthly) }) : t("calc.none")}
          </p>
          {licenses > 0 && (
            <p className="mt-4 border-t border-[#dbeaf2] pt-4 text-sm text-[#33507a]">
              {t("calc.spend", { v: money.format(spend), n: licenses })}
            </p>
          )}
          <p className="mt-5 text-xs leading-relaxed text-[#5b7390]">
            {t("calc.assumption")}
          </p>
          <p className="mt-3 text-sm font-semibold leading-relaxed text-[#03045e]">{t("calc.compare")}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <LinkButton href="https://app.mekovault.com/signup" external size="lg" className="w-full max-sm:px-3 max-sm:text-[15px] sm:w-auto">
              {t("calc.cta")} <ArrowRight />
            </LinkButton>
            <button
              type="button"
              onClick={share}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-[10px] border border-[#c9dde8] bg-white px-5 text-sm font-bold text-[#03045e] transition-colors hover:border-[#0077b6]"
            >
              <Share2 className="size-4" />
              {shared === "copied" ? t("calc.share.copied") : shared === "failed" ? t("calc.share.failed") : t("calc.share")}
            </button>
          </div>
          <p className="mt-2 text-xs text-[#5b7390]">{t("calc.share.hint")}</p>
        </div>
      </div>
    </div>
  );
}

function ToolRow({
  id,
  name,
  on,
  count,
  price,
  inputClass,
  countLabel,
  priceLabel,
  onToggle,
  onCount,
  onPrice,
}: {
  id: string;
  name: string;
  on: boolean;
  count: number;
  price: number;
  inputClass: string;
  countLabel: string;
  priceLabel: string;
  onToggle: (v: boolean) => void;
  onCount: (v: number) => void;
  onPrice: (v: number) => void;
}) {
  return (
    <>
      <label
        htmlFor={`calc-tool-${id}`}
        className={cn("flex min-w-0 cursor-pointer items-center gap-2.5 py-1 text-sm font-semibold", on ? "text-[#03045e]" : "text-[#5b7390]")}
      >
        <input
          id={`calc-tool-${id}`}
          type="checkbox"
          checked={on}
          onChange={(e) => onToggle(e.target.checked)}
          className="size-[18px] shrink-0 cursor-pointer accent-[#0077b6]"
        />
        <span className="min-w-0 leading-snug">{name}</span>
      </label>
      <input
        type="number"
        inputMode="numeric"
        aria-label={countLabel}
        min={1}
        max={COUNT_MAX}
        step={1}
        value={count}
        disabled={!on}
        onChange={(e) => onCount(Number(e.target.value))}
        className={inputClass}
      />
      <input
        type="number"
        inputMode="numeric"
        aria-label={priceLabel}
        min={1}
        max={PRICE_MAX}
        step={1}
        value={price}
        disabled={!on}
        onChange={(e) => onPrice(Number(e.target.value))}
        className={inputClass}
      />
    </>
  );
}

function Field({
  id,
  label,
  hint,
  value,
  min,
  max,
  step,
  prefix,
  suffix,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  prefix?: string;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  const clampField = (v: number) => Math.min(max, Math.max(min, Number.isFinite(v) ? v : min));
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <label htmlFor={id} className="text-sm font-bold text-[#03045e]">
          {label}
        </label>
        <div className="flex items-center gap-1.5 text-sm tabular-nums">
          {prefix && <span className="text-xs font-semibold text-[#5b7390]">{prefix}</span>}
          <input
            id={id}
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(clampField(Number(e.target.value)))}
            className="h-9 w-24 rounded-md border border-[#c9dde8] bg-white px-2 text-right font-semibold outline-none focus:border-[#0077b6] focus:ring-2 focus:ring-[#0077b6]/25"
          />
          {suffix && <span className="text-xs font-semibold text-[#5b7390]">{suffix}</span>}
        </div>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full"
      />
      {hint && <p className="mt-1 text-xs text-[#5b7390]">{hint}</p>}
    </div>
  );
}
