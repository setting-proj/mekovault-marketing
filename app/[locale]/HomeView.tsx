"use client";

/**
 * Home · dirección A: "el panel es el sitio".
 *
 * Con ritmo: primero el producto, después las guías (2026-12-07):
 *   1. Hero: texto a la izquierda + el producto trabajando (HeroDemo, tres momentos).
 *   2. Navy: detalle de una baja + "Personas pide. Y listo".
 *   3. Licencias: texto + pantalla de Licencias y la lista de plataformas.
 *   4. Cifras grandes + calculadora de fuga.
 *   5. Cómo funciona: el flujo de una solicitud (WorkflowDiagram).
 *   6. Preguntas.
 *   7. Llamado final (lo único centrado).
 */

import { ArrowRight, Check } from "lucide-react";

import { Container } from "@/components/Container";
import { ArrowLink, LinkButton } from "@/components/Button";
import { EyebrowBadge, Section, SectionHeading } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import { LeakCalculator } from "@/components/LeakCalculator";
import { FAQ } from "@/components/FAQ";
import { WorkflowDiagram } from "@/components/WorkflowDiagram";
import { LogoMarquee } from "@/components/LogoMarquee";
import { HeroDemo } from "@/components/HeroDemo";
import { SecurityCheck } from "@/components/SecurityCheck";
import { TicketDetailPanel } from "@/components/panels/TicketDetailPanel";
import { LicensesPanel } from "@/components/panels/LicensesPanel";
import { StatusPill } from "@/components/panels/shared";
import Link from "@/components/Link";
import { useI18n, useT } from "@/lib/i18n/I18nProvider";
import type { TranslationKey } from "@/lib/i18n/dictionaries";
import { formatStartingRate } from "@/lib/pricing";

/** Preguntas literales de dueños (ChatGPT, Gemini y Semrush, 2026-10-11) con su guía. */
const SEARCHES: Array<{ key: TranslationKey; href: string }> = [
  { key: "searches.q1", href: "/recursos/baja-empleado-google-workspace" },
  { key: "searches.q2", href: "/recursos/correo-del-que-se-va" },
  { key: "searches.q3", href: "/recursos/licencias-que-sigues-pagando" },
  { key: "searches.q4", href: "/recursos/aplicaciones-vinculadas" },
  { key: "searches.q5", href: "/conectores/buk" },
  { key: "searches.q6", href: "/recursos/que-preguntar-antes-de-contratar" },
  { key: "searches.q7", href: "/recursos/inventario-de-software" },
  { key: "searches.q8", href: "/recursos/licencias-sin-usar" },
];

/** En inglés y portugués se enlazan solo las guías que existen en ese idioma. */
const SEARCHES_INTL: Array<{ key: TranslationKey; href: string }> = [
  { key: "searches.q1", href: "/recursos/baja-empleado-google-workspace" },
  { key: "searches.q2", href: "/recursos/offboarding-digital" },
  { key: "searches.q3", href: "/recursos/licencias-que-sigues-pagando" },
  { key: "searches.q4", href: "/recursos/aplicaciones-vinculadas" },
  { key: "searches.q5", href: "/recursos/que-es-el-control-de-cuentas-y-licencias" },
  { key: "searches.q6", href: "/recursos/que-preguntar-antes-de-contratar" },
  { key: "searches.q7", href: "/recursos/inventario-de-software" },
  { key: "searches.q8", href: "/recursos/licencias-sin-usar" },
];

/** Las tres puertas del inicio: un pilar por lo que le pasa hoy a la empresa. */
const DOORS: Array<{ href: string; title: TranslationKey; desc: TranslationKey; cta: TranslationKey }> = [
  { href: "/products", title: "doors.1.title", desc: "doors.1.desc", cta: "doors.1.cta" },
  { href: "/license-control", title: "doors.2.title", desc: "doors.2.desc", cta: "doors.2.cta" },
  { href: "/platforms", title: "doors.3.title", desc: "doors.3.desc", cta: "doors.3.cta" },
];

export function HomeView() {
  const { t, locale } = useI18n();
  return (
    <>
      {/* 1. Hero */}
      <section className="overflow-hidden border-b border-[#dbeaf2] bg-white">
        <Container className="grid grid-cols-[minmax(0,1fr)] gap-10 pt-14 sm:pt-20 lg:grid-cols-[minmax(0,500px)_minmax(0,1fr)] lg:gap-12 lg:pt-20">
          <div className="flex flex-col gap-7 lg:pb-16 lg:pt-6">
            <h1 className="text-[36px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#03045e] sm:text-[46px] lg:text-[50px]">
              {t("hero.title.line1")}
              <br />
              <span className="text-[#0077b6]">{t("hero.title.line2")}</span>
            </h1>
            <p className="max-w-[520px] text-pretty text-[17px] leading-[1.55] text-[#33507a] sm:text-[19px]">
              {t("hero.subtitle")}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-4">
              <LinkButton href="https://app.mekovault.com/signup" external size="lg">
                {t("hero.cta.signup")}
              </LinkButton>
              <ArrowLink href="#como-funciona" className="text-[17px]">
                {t("hero.cta.how")}
              </ArrowLink>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-7 gap-y-2 text-sm font-semibold text-[#33507a]">
              <span>{t("hero.trust.1")}</span>
              <span>{t("hero.trust.2")}</span>
              <span>{t("hero.trust.3")}</span>
            </div>
          </div>

          <div className="min-w-0 self-start pb-12 lg:pb-16">
            <HeroDemo />
          </div>
        </Container>
      </section>

      {/* Plataformas que se pagan por persona */}
      <LogoMarquee />

      {/* 1b. Tres puertas: Cuentas, Licencias y gasto, Aplicaciones (2026-10-11) */}
      <Section id="puertas" compact tone="panel" className="border-b border-[#dbeaf2]">
        <Container>
          <SectionHeading eyebrow={t("doors.eyebrow")} title={t("doors.title")} desc={t("doors.desc")} />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {DOORS.map((d) => (
              <Link
                key={d.href}
                href={d.href}
                className="group flex h-full flex-col rounded-[14px] border border-[#c9dde8] bg-white p-6 transition-colors hover:border-[#0077b6]"
              >
                <h3 className="text-[22px] font-extrabold tracking-[-0.02em] text-[#03045e]">{t(d.title)}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-[#33507a]">{t(d.desc)}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-[15px] font-bold text-[#0077b6]">
                  {t(d.cta)} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            ))}
          </div>
        </Container>
      </Section>

      {/* 1b. Gobernanza: todo nace en la nómina (Jorge, 2026-10-03) */}
      <Section id="gobernanza" tone="panel" className="scroll-mt-20 border-b border-[#dbeaf2]">
        <Container className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <div className="flex flex-col gap-7">
            <SectionHeading eyebrow={t("gov.home.eyebrow")} title={t("gov.home.title")} desc={t("gov.home.desc")} />
            <ul className="flex flex-col gap-4">
              <Bullet strong={t("gov.home.b1.strong")} rest={t("gov.home.b1.rest")} />
              <Bullet strong={t("gov.home.b2.strong")} rest={t("gov.home.b2.rest")} />
              <Bullet strong={t("gov.home.b3.strong")} rest={t("gov.home.b3.rest")} />
            </ul>
            <ArrowLink href="/account-governance" className="text-base">
              {t("gov.home.link")}
            </ArrowLink>
          </div>
          <Reveal>
            <GovernanceOriginCard />
          </Reveal>
        </Container>
      </Section>

      {/* 2. Cuando alguien entra o sale (navy) */}
      <Section tone="navy" id="salida">
        <Container className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:items-start lg:gap-16">
          <Reveal>
            <TicketDetailPanel />
          </Reveal>
          <div className="flex flex-col gap-7 lg:pt-2">
            <SectionHeading tone="dark" eyebrow={t("exit.eyebrow")} title={t("exit.title")} desc={t("exit.desc")} />
            <ul className="flex flex-col gap-4">
              <Bullet dark strong={t("exit.b1.strong")} rest={t("exit.b1.rest")} />
              <Bullet dark strong={t("exit.b2.strong")} rest={t("exit.b2.rest")} />
              <Bullet dark strong={t("exit.b3.strong")} rest={t("exit.b3.rest")} />
            </ul>
            <ArrowLink href="/products" tone="sky" className="text-base">
              {t("exit.link")}
            </ArrowLink>
          </div>
        </Container>
      </Section>

      {/* 3. Plataformas y licencias */}
      <Section id="licencias">
        <Container className="grid grid-cols-[minmax(0,1fr)] gap-12 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:items-start lg:gap-16">
          <div className="flex flex-col gap-6 lg:pt-2">
            <SectionHeading eyebrow={t("lic.eyebrow")} title={t("lic.title")} desc={t("lic.desc")} />
            <div className="flex flex-col gap-3">
              <PlatformRow name={t("lic.p1.name")} desc={t("lic.p1.desc")} connected />
              <PlatformRow name={t("lic.p2.name")} desc={t("lic.p2.desc")} />
              <PlatformRow name={t("lic.p3.name")} desc={t("lic.p3.desc")} connected />
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-2">
              <ArrowLink href="/license-control" tone="blue" className="text-base">
                {t("lic.link")}
              </ArrowLink>
              <ArrowLink href="/compras-de-software" tone="blue" className="text-base">
                {t("lic.link.compras")}
              </ArrowLink>
            </div>
          </div>
          <Reveal>
            <LicensesPanel />
          </Reveal>
        </Container>
      </Section>

      {/* 4. Cifras grandes + calculadora */}
      <Section id="calculadora" tone="panel" className="scroll-mt-20 border-y border-[#dbeaf2]">
        <Container>
          <SectionHeading eyebrow={t("calc.eyebrow")} title={t("calc.title")} desc={t("calc.subtitle")} />
          <div className="mt-12 grid gap-8 border-y border-[#dbeaf2] py-8 sm:grid-cols-3 sm:gap-10">
            <Figure value={t("calc.fig1.value")} label={t("calc.fig1.label")} />
            <Figure value={t("calc.fig2.value")} label={t("calc.fig2.label")} />
            <Figure value={t("calc.fig3.value")} label={t("calc.fig3.label")} />
          </div>
          <Reveal>
            <div className="mt-10">
              <LeakCalculator />
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 5. Cómo funciona */}
      <Section id="como-funciona" className="scroll-mt-20">
        <Container>
          <SectionHeading eyebrow={t("how.eyebrow")} title={t("how.title")} desc={t("workflow.subtitle")} />
          <Reveal>
            <div className="mt-12">
              <WorkflowDiagram />
            </div>
          </Reveal>
        </Container>
      </Section>

      {/* 6a. Seguridad a la vista: la verificación de acceso del portal (2026-12-07) */}
      <Section id="seguridad" tone="panel" className="scroll-mt-20 border-y border-[#dbeaf2]">
        <Container className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,560px)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <div className="flex flex-col gap-7">
            <SectionHeading eyebrow={t("sec.eyebrow")} title={t("sec.title")} desc={t("sec.desc")} />
            <ul className="flex flex-col gap-4">
              <Bullet strong={t("sec.b1.strong")} rest={t("sec.b1.rest")} />
              <Bullet strong={t("sec.b2.strong")} rest={t("sec.b2.rest")} />
              <Bullet strong={t("sec.b3.strong")} rest={t("sec.b3.rest")} />
            </ul>
            <ArrowLink href="/governance" className="text-base">
              {t("sec.link")}
            </ArrowLink>
          </div>
          <SecurityCheck />
        </Container>
      </Section>

      {/* 6. Preguntas */}
      <Section id="faq">
        <Container className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:gap-16">
          <SectionHeading eyebrow={t("faq.eyebrow")} title={t("faq.title")} desc={t("faq.subtitle")} />
          <FAQ
            items={[
              { q: t("faq.free.q"), a: t("faq.free.a") },
              { q: t("faq.it.q"), a: t("faq.it.a") },
              { q: t("faq.security.q"), a: t("faq.security.a") },
              { q: t("faq.leave.q"), a: t("faq.leave.a") },
              { q: t("faq.platforms.q"), a: t("faq.platforms.a") },
              { q: t("faq.licenses.q"), a: t("faq.licenses.a") },
              { q: t("faq.other.q"), a: t("faq.other.a") },
              { q: t("faq.setup.q"), a: t("faq.setup.a") },
              { q: t("faq.support.q"), a: t("faq.support.a") },
            ]}
          />
        </Container>
      </Section>

      {/* 1a. Las preguntas que la gente busca (guías en español; plan de marketing 2026-10-11) */}
      {(
        <Section id="preguntas" compact tone="panel" className="border-y border-[#dbeaf2]">
          <Container>
            <SectionHeading eyebrow={t("searches.eyebrow")} title={t("searches.title")} desc={t("searches.desc")} />
            <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {(locale.startsWith("es") ? SEARCHES : SEARCHES_INTL).map((s) => (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    className="flex h-full items-start justify-between gap-4 rounded-[10px] border border-[#dbeaf2] bg-white p-5 text-[16px] font-bold leading-snug text-[#03045e] transition-colors hover:border-[#0077b6]"
                  >
                    <span>{t(s.key)}</span>
                    <ArrowRight className="mt-0.5 size-5 shrink-0 text-[#0077b6]" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <ArrowLink href="/recursos" className="text-base">
                {t("searches.link")}
              </ArrowLink>
            </div>
          </Container>
        </Section>
      )}

      {/* 7. Llamado final */}
      <Section>
        <Container size="narrow">
          <div className="rounded-[12px] bg-[#03045e] px-6 py-12 text-center text-white sm:px-14 sm:py-16">
            <EyebrowBadge tone="cyan" className="mx-auto">
              {t("cta.pricing_line", { price: formatStartingRate(locale) })}
            </EyebrowBadge>
            <h2 className="mt-4 text-balance text-[30px] font-extrabold leading-[1.1] tracking-[-0.025em] text-white sm:text-[40px]">
              {t("cta.title")}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-pretty text-[17px] leading-relaxed text-[#b9d7e6]">{t("cta.subtitle")}</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <LinkButton href="https://app.mekovault.com/signup" external size="lg" variant="secondary">
                {t("cta.signup")} <ArrowRight />
              </LinkButton>
              <LinkButton href="/pricing" size="lg" variant="white">
                {t("cta.pricing")}
              </LinkButton>
            </div>
          </div>
        </Container>
      </Section>
    </>
  );
}

/* ------------------------------------------------------------ */

function Bullet({ strong, rest, dark = false }: { strong: string; rest: string; dark?: boolean }) {
  return (
    <li className="flex items-start gap-3.5">
      <Check className="mt-0.5 size-[22px] shrink-0 text-[#00b4d8]" strokeWidth={2.4} aria-hidden />
      <span className={"text-base leading-[1.5] " + (dark ? "text-white" : "text-[#03045e]")}>
        <strong className="font-bold">{strong}</strong> {rest}
      </span>
    </li>
  );
}

function PlatformRow({ name, desc, connected = false }: { name: string; desc: string; connected?: boolean }) {
  const t = useT();
  return (
    <div
      className={
        "flex items-center gap-3 rounded-[10px] border px-4 py-3.5 " +
        (connected ? "border-[#c9dde8] bg-white" : "border-dashed border-[#c9dde8] bg-white")
      }
    >
      {connected ? (
        <svg viewBox="0 0 24 24" className="size-[26px] shrink-0 text-[#0077b6]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M3 10h18" />
          <path d="M8 15h4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="size-[26px] shrink-0 text-[#5b7390]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v4l3 2" />
        </svg>
      )}
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className={"text-base font-extrabold " + (connected ? "text-[#03045e]" : "text-[#33507a]")}>{name}</span>
        <span className="text-[13px] text-[#33507a]">{desc}</span>
      </div>
      <StatusPill tone={connected ? "green" : "gray"} className="ml-auto">
        {connected ? t("lic.status.connected") : t("status.soon")}
      </StatusPill>
    </div>
  );
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="text-[34px] font-extrabold leading-none tracking-[-0.03em] text-[#03045e] sm:text-[40px]">{value}</div>
      <p className="max-w-[300px] text-[15px] leading-relaxed text-[#33507a]">{label}</p>
    </div>
  );
}

/** Tarjeta del inicio: una persona que deja la organización y lo que sigue cobrando. Datos de ejemplo. */
function GovernanceOriginCard() {
  const t = useT();
  const rows: Array<{ name: string; ok: boolean }> = [
    { name: "Google Workspace", ok: true },
    { name: "Slack", ok: true },
    { name: "Figma", ok: false },
    { name: "Adobe Creative Cloud", ok: false },
    { name: "Canva", ok: true },
  ];
  return (
    <div className="rounded-2xl border border-[#dbeaf2] bg-white p-5 shadow-[0_18px_50px_-30px_rgba(3,4,94,0.35)]">
      <div className="flex items-start justify-between gap-4 border-b border-[#e8f1f6] pb-4">
        <div>
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#0077b6]">{t("agov.panel.origin")}</p>
          <p className="mt-1 text-[16px] font-extrabold text-[#03045e]">{t("agov.panel.person")}</p>
          <p className="text-[13px] text-[#33507a]">{t("agov.panel.person_meta")}</p>
        </div>
        <span className="shrink-0 rounded-full bg-[#fde8e6] px-3 py-1 text-[12px] font-bold text-[#c0392b]">{t("agov.panel.badge")}</span>
      </div>
      <ul className="divide-y divide-[#e8f1f6]">
        {rows.map((r) => (
          <li key={r.name} className="flex items-center justify-between py-3">
            <span className="text-[14.5px] font-semibold text-[#03045e]">{r.name}</span>
            <span className={r.ok ? "text-[13px] font-semibold text-[#1f7f4f]" : "text-[13px] font-semibold text-[#c0392b]"}>
              {r.ok ? t("agov.panel.closed") : t("agov.panel.still_paying")}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-4 rounded-xl bg-[#f7fbfd] p-3 text-[13px] leading-relaxed text-[#0a4a73]">{t("agov.panel.note")}</p>
    </div>
  );
}
