import { useMemo, useState } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { FlaskConical, RotateCcw, Save, AlertCircle, CheckCircle2, Info, BookOpen, Check } from "lucide-react";
import { usePageMeta } from "@/components/layout";
import { CALCS, getCalc, parseNum, fmt, type CalcDef, type CalcResult } from "@/lib/calc";
import { LESSONS } from "@/lib/theory";
import { useRecent } from "@/lib/storage";

export default function CalculatorPage() {
  const search = useSearch();
  const [, setLocation] = useLocation();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const calc = getCalc(params.get("id")) ?? CALCS[0];
  usePageMeta(`${calc.title} есептеу`, `${calc.title}: ${calc.formula}. Қадамдап есептеу, бірліктер және түсіндірме — QurylysCalc.`);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 md:py-14">
      <header className="rise">
        <p className="text-sm font-semibold text-primary">Есептеулер</p>
        <h1 className="font-display mt-2 text-3xl md:text-4xl font-bold">Материал қасиеттерін есептеу</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">Ондық бөлшекті үтірмен де, нүктемен де жазуға болады. Нәтиже енгізілген мәндер дұрыс болғанда ғана көрсетіледі және әр өзгерісте қайта есептеледі.</p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
        <nav aria-label="Есептеу түрлері" className="flex lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 -mx-4 px-4 lg:mx-0 lg:px-0 snap-x">
          {CALCS.map((c) => {
            const on = c.id === calc.id;
            return (
              <button
                key={c.id}
                onClick={() => setLocation(`/calculator?id=${c.id}`)}
                data-testid={`button-calc-${c.id}`}
                aria-pressed={on}
                className={`snap-start shrink-0 text-left rounded-xl border px-4 py-3 transition-all ${
                  on ? "border-primary bg-primary text-primary-foreground shadow-[0_8px_20px_-10px_hsl(218_88%_42%/.8)]" : "border-border bg-card hover:border-primary/40"
                }`}
              >
                <span className="block text-sm font-semibold whitespace-nowrap">{c.title}</span>
                <span className={`formula block text-xs mt-0.5 whitespace-nowrap ${on ? "text-primary-foreground/80" : "text-muted-foreground"}`}>{c.formula.split("→")[0]}</span>
              </button>
            );
          })}
        </nav>
        <CalcPanel key={`${calc.id}|${search}`} calc={calc} params={params} />
      </div>
    </div>
  );
}

function CalcPanel({ calc, params }: { calc: CalcDef; params: URLSearchParams }) {
  const initial = useMemo(() => Object.fromEntries(calc.inputs.map((i) => [i.key, params.get(i.key) ?? ""])), [calc, params]);
  const [vals, setVals] = useState<Record<string, string>>(initial);
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [savedSig, setSavedSig] = useState<string | null>(null);
  const { add } = useRecent();

  const parsed = useMemo((): { errs: Record<string, string>; result: Extract<CalcResult, { ok: true }> | null } => {
    const nums: Record<string, number> = {};
    const errs: Record<string, string> = {};
    for (const i of calc.inputs) {
      const p = parseNum(vals[i.key] ?? "");
      if (p.error) errs[i.key] = p.error;
      else nums[i.key] = p.value!;
    }
    if (Object.keys(errs).length) return { errs, result: null };
    const r = calc.compute(nums);
    return r.ok ? { errs: {}, result: r } : { errs: r.errors, result: null };
  }, [vals, calc]);

  const sig = JSON.stringify(vals);
  const allEmpty = calc.inputs.every((i) => !(vals[i.key] ?? "").trim());
  const showErr = (k: string) => parsed.errs[k] && (touched[k] || ((vals[k] ?? "").trim() !== "" && !parseNum(vals[k]).error));
  const lessons = LESSONS.filter((l) => l.related.includes(calc.id));

  const setVal = (k: string, v: string) => setVals((p) => ({ ...p, [k]: v }));
  const loadExample = () => {
    setVals(Object.fromEntries(calc.inputs.map((i) => [i.key, i.example])));
    setTouched({});
  };
  const reset = () => {
    setVals(Object.fromEntries(calc.inputs.map((i) => [i.key, ""])));
    setTouched({});
  };
  const save = () => {
    if (!parsed.result) return;
    add({ calcId: calc.id, inputs: vals, value: parsed.result.value });
    setSavedSig(sig);
  };

  return (
    <section className="rise grid gap-6 xl:grid-cols-[1fr_1fr]" aria-labelledby="calc-title">
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
        <h2 id="calc-title" className="font-display text-2xl font-bold">{calc.title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{calc.short}</p>
        <div className="mt-5 rounded-xl bg-[hsl(220_70%_22%)] text-white px-5 py-4 relative overflow-hidden">
          <div className="absolute inset-0 blueprint-dark" aria-hidden />
          <p className="relative formula text-xl sm:text-2xl" data-testid="text-formula">{calc.formula}</p>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{calc.description}</p>

        <form className="mt-6 space-y-4" onSubmit={(e) => e.preventDefault()} noValidate>
          {calc.inputs.map((i) => {
            const err = showErr(i.key) ? parsed.errs[i.key] : undefined;
            const id = `in-${calc.id}-${i.key}`;
            return (
              <div key={i.key}>
                <label htmlFor={id} className="flex items-baseline justify-between gap-2 text-sm font-semibold">
                  <span>
                    {i.label} <span className="formula text-primary">{i.symbol}</span>
                  </span>
                  <span className="text-xs font-normal text-muted-foreground">өлшем бірлігі: {i.unit}</span>
                </label>
                <div className={`mt-1.5 flex items-stretch rounded-xl border bg-background transition-shadow focus-within:ring-4 ${err ? "border-destructive focus-within:ring-destructive/15" : "border-input focus-within:border-primary focus-within:ring-primary/15"}`}>
                  <input
                    id={id}
                    inputMode="decimal"
                    autoComplete="off"
                    value={vals[i.key] ?? ""}
                    onChange={(e) => setVal(i.key, e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, [i.key]: true }))}
                    placeholder={`мысалы, ${i.example}`}
                    aria-invalid={!!err}
                    aria-describedby={`${id}-hint ${id}-err`}
                    aria-label={`${i.label}, ${i.unit}`}
                    data-testid={`input-${i.key}`}
                    className="formula min-w-0 flex-1 bg-transparent px-4 py-3 text-base outline-none placeholder:text-muted-foreground/60"
                  />
                  <span className="formula grid place-items-center border-l border-border px-3 text-sm text-muted-foreground">{i.unit}</span>
                </div>
                {i.hint && <p id={`${id}-hint`} className="mt-1 text-xs text-muted-foreground">{i.hint}</p>}
                <p id={`${id}-err`} role={err ? "alert" : undefined} className="mt-1 text-xs font-medium text-destructive flex items-center gap-1" data-testid={`error-${i.key}`}>
                  {err && (<><AlertCircle className="h-3.5 w-3.5" aria-hidden /> {err}</>)}
                </p>
              </div>
            );
          })}
          <div className="flex flex-wrap gap-2 pt-1">
            <button type="button" onClick={loadExample} data-testid="button-example" className="inline-flex items-center gap-2 rounded-xl bg-secondary px-4 py-2.5 text-sm font-semibold text-secondary-foreground hover:bg-secondary/70 active:scale-[.98] transition">
              <FlaskConical className="h-4 w-4" aria-hidden /> Мысалды енгізу
            </button>
            <button type="button" onClick={reset} data-testid="button-reset" className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:bg-muted active:scale-[.98] transition">
              <RotateCcw className="h-4 w-4" aria-hidden /> Тазалау
            </button>
          </div>
          <p className="text-xs text-muted-foreground flex gap-1.5"><Info className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden /> Мысал: {calc.exampleNote}</p>
        </form>
      </div>

      <div className="space-y-6">
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-7" aria-live="polite" data-testid="panel-result">
          <h3 className="font-display text-lg font-bold">Шешім қадамдары</h3>
          {parsed.result ? (
            <div key={sig}>
              <ol className="mt-4 space-y-3">
                {parsed.result.steps.map((s, idx) => (
                  <li key={idx} className="rise flex gap-3" style={{ animationDelay: `${idx * 70}ms` }}>
                    <span className="formula grid h-7 w-7 shrink-0 place-items-center rounded-md bg-secondary text-xs font-semibold text-primary">{String(idx + 1).padStart(2, "0")}</span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{s.title}</p>
                      <p className="formula mt-0.5 text-sm sm:text-base break-words">{s.expr}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="rise mt-6 rounded-xl bg-primary p-5 text-primary-foreground" style={{ animationDelay: "300ms" }}>
                <p className="text-xs uppercase tracking-[.16em] text-primary-foreground/75">Жауап</p>
                <p className="formula mt-1 text-3xl sm:text-4xl font-semibold" data-testid="text-result">
                  {calc.resultSymbol} = {fmt(parsed.result.value, 3)} {calc.resultUnit}
                </p>
                <p className="mt-3 text-sm text-primary-foreground/90 flex gap-2"><CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" aria-hidden /> {parsed.result.interpretation}</p>
              </div>
              <button onClick={save} disabled={savedSig === sig} data-testid="button-save" className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold hover:bg-muted disabled:opacity-60 disabled:cursor-default transition">
                {savedSig === sig ? <><Check className="h-4 w-4 text-primary" aria-hidden /> Тарихқа сақталды</> : <><Save className="h-4 w-4" aria-hidden /> Тарихқа сақтау</>}
              </button>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-border bg-muted/50 p-6 text-sm text-muted-foreground">
              {allEmpty
                ? "Мәндерді енгізіңіз немесе «Мысалды енгізу» батырмасын басыңыз — шешім осы жерде қадамдап пайда болады."
                : "Барлық өрістерді дұрыс толтырыңыз. Қате өрістердің астында түсіндірме көрсетілген."}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 sm:p-7">
          <h3 className="font-display text-lg font-bold">Белгілер</h3>
          <dl className="mt-3 divide-y divide-border">
            {calc.symbols.map((s) => (
              <div key={s.symbol} className="grid grid-cols-[64px_1fr_auto] gap-3 py-2 text-sm">
                <dt className="formula font-semibold text-primary">{s.symbol}</dt>
                <dd>{s.meaning}</dd>
                <dd className="formula text-muted-foreground">{s.unit}</dd>
              </div>
            ))}
          </dl>
          {lessons.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {lessons.map((l) => (
                <Link key={l.id} href={`/theory?topic=${l.id}`} data-testid={`link-lesson-${l.id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground hover:bg-secondary/70">
                  <BookOpen className="h-3.5 w-3.5" aria-hidden /> {l.title}
                </Link>
              ))}
            </div>
          )}
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed">Бұл есептеу оқу мақсатына арналған. Ол инженерлік есепті, зертханалық сынақ хаттамасын немесе ресми сертификаттауды алмастырмайды.</p>
      </div>
    </section>
  );
}
