import { Link } from "wouter";
import { ArrowRight, Calculator, BookOpen, Sigma, ListChecks, GraduationCap, History, Trash2, Sparkles } from "lucide-react";
import { usePageMeta } from "@/components/layout";
import { CALCS, getCalc, fmt } from "@/lib/calc";
import { LESSONS } from "@/lib/theory";
import { useRecent } from "@/lib/storage";

export default function HomePage() {
  usePageMeta("", "QurylysCalc — құрылыс материалдарының тығыздығын, кеуектілігін, су сіңіруін, беріктігін қадамдап есептеуге және теорияны үйренуге арналған оқу көмекшісі.");
  const { items, remove, clear } = useRecent();

  return (
    <>
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 blueprint" aria-hidden />
        <div className="absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-[hsl(205_95%_85%/.45)] blur-3xl" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 pt-14 pb-16 md:pt-24 md:pb-24 grid gap-12 lg:grid-cols-[1.15fr_.85fr] items-center">
          <div>
            <p className="rise inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-3 py-1 text-xs font-semibold text-primary">
              <GraduationCap className="h-3.5 w-3.5" aria-hidden /> Құрылыс материалтану студенттеріне
            </p>
            <h1 className="rise font-display mt-5 text-[44px] leading-[1.02] sm:text-6xl md:text-7xl font-bold text-foreground" style={{ animationDelay: "60ms" }}>
              Qurylys<span className="text-primary">Calc</span>
            </h1>
            <p className="rise mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground" style={{ animationDelay: "120ms" }}>
              Жай ғана сан емес — әр есептің <span className="text-foreground font-semibold">неге солай шығатынын</span> көрсететін көмекші. Формула, бірліктер, мәндерді қою және қорытынды — бәрі қадам-қадаммен.
            </p>
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "180ms" }}>
              <Link href="/calculator" data-testid="link-hero-calculator" className="group inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground shadow-[0_10px_24px_-10px_hsl(218_88%_42%/.8)] transition-transform hover:-translate-y-0.5">
                <Calculator className="h-4 w-4" aria-hidden /> Есептеуді бастау
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
              <Link href="/theory" data-testid="link-hero-theory" className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 font-semibold text-foreground transition-colors hover:border-primary/40">
                <BookOpen className="h-4 w-4 text-primary" aria-hidden /> Теорияны оқу
              </Link>
            </div>
          </div>

          <div className="rise relative" style={{ animationDelay: "240ms" }} aria-hidden>
            <div className="relative rounded-2xl bg-[hsl(220_70%_22%)] p-6 text-[hsl(210_80%_94%)] shadow-[0_30px_60px_-25px_hsl(220_70%_22%/.7)] overflow-hidden">
              <div className="absolute inset-0 blueprint-dark" />
              <div className="relative">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[.18em] text-[hsl(205_80%_75%)]">
                  <span>Сызба № 04</span>
                  <span>Бетон текшесі</span>
                </div>
                <div className="mt-6 flex items-end gap-6">
                  <div className="relative h-28 w-28 shrink-0">
                    <div className="absolute inset-0 border-2 border-[hsl(205_90%_70%)] bg-[hsl(205_90%_70%/.08)]" />
                    <div className="absolute -top-3 left-3 right-[-12px] h-3 skew-x-[-45deg] origin-bottom-left border-2 border-b-0 border-[hsl(205_90%_70%)]" />
                    <div className="absolute -bottom-6 left-0 right-0 text-center formula text-[11px]">150 мм</div>
                    <div className="absolute left-1/2 -top-12 -translate-x-1/2 flex flex-col items-center">
                      <span className="formula text-xs">F</span>
                      <span className="h-6 w-0.5 bg-[hsl(205_90%_70%)]" />
                    </div>
                  </div>
                  <div className="formula space-y-2 text-sm">
                    <p className="text-[hsl(205_80%_75%)]">R = 10·F / A</p>
                    <p>R = 10 × 562,5 / 225</p>
                    <p className="text-2xl font-semibold text-white">25 МПа</p>
                  </div>
                </div>
                <div className="mt-10 grid grid-cols-3 gap-2 text-center text-[11px]">
                  {["Формула", "Қою", "Жауап"].map((s, i) => (
                    <div key={s} className="rounded-md border border-[hsl(205_90%_70%/.35)] py-2">
                      <span className="formula text-[hsl(205_80%_75%)]">0{i + 1}</span> {s}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
        <div className="grid gap-4 md:grid-cols-6">
          <Link href="/calculator" data-testid="card-entry-calculator" className="group md:col-span-4 rounded-2xl border border-border bg-card p-6 md:p-8 transition-all hover:border-primary/40 hover:-translate-y-0.5">
            <Calculator className="h-7 w-7 text-primary" aria-hidden />
            <h2 className="font-display mt-4 text-2xl font-bold">Есептеулер</h2>
            <p className="mt-2 text-muted-foreground max-w-lg">Алты негізгі қасиет: енгізу, тексеру, мәндерді қою және нәтижені түсіндіру.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {CALCS.map((c) => (
                <span key={c.id} className="formula rounded-md bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">{c.formula.split("→")[0]}</span>
              ))}
            </div>
          </Link>
          <Link href="/formulas" data-testid="card-entry-formulas" className="group md:col-span-2 rounded-2xl bg-primary p-6 md:p-8 text-primary-foreground transition-transform hover:-translate-y-0.5">
            <Sigma className="h-7 w-7" aria-hidden />
            <h2 className="font-display mt-4 text-2xl font-bold">Формулалар</h2>
            <p className="mt-2 text-primary-foreground/80">Іздеу, белгілер мен бірліктер, есептеуге бір басумен өту.</p>
            <ArrowRight className="mt-6 h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
          <Link href="/theory" data-testid="card-entry-theory" className="group md:col-span-3 rounded-2xl border border-border bg-card p-6 md:p-8 transition-all hover:border-primary/40 hover:-translate-y-0.5">
            <BookOpen className="h-7 w-7 text-primary" aria-hidden />
            <h2 className="font-display mt-4 text-2xl font-bold">Теория</h2>
            <ul className="mt-4 space-y-1.5 text-sm">
              {LESSONS.map((l) => (
                <li key={l.id} className="flex items-center gap-2 text-muted-foreground">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {l.title}
                </li>
              ))}
            </ul>
          </Link>
          <div className="md:col-span-3 rounded-2xl border border-dashed border-primary/30 bg-secondary/50 p-6 md:p-8">
            <ListChecks className="h-7 w-7 text-primary" aria-hidden />
            <h2 className="font-display mt-4 text-xl font-bold">Қалай оқу керек</h2>
            <ol className="mt-3 space-y-2 text-sm text-muted-foreground list-decimal pl-5">
              <li>Теориядан ұғымды оқыңыз.</li>
              <li>Формуладағы әр белгі мен бірлікті тексеріңіз.</li>
              <li>«Мысал» батырмасымен нақты есепті қараңыз, содан кейін өз мәндеріңізді енгізіңіз.</li>
              <li>Қадамдарды қағазда қайталап, жауапты салыстырыңыз.</li>
            </ol>
          </div>
          <Link href="/ai-analysis" data-testid="card-entry-ai" className="group md:col-span-6 rounded-2xl border border-primary/30 bg-card p-6 md:p-8 transition-all hover:border-primary/50 hover:-translate-y-0.5 grid gap-4 md:grid-cols-[1fr_auto] items-center">
            <div>
              <Sparkles className="h-7 w-7 text-primary" aria-hidden />
              <h2 className="font-display mt-4 text-2xl font-bold">ЖИ арқылы есепті талдау</h2>
              <p className="mt-2 text-muted-foreground max-w-2xl">Есеп шартын мәтінмен жазыңыз: ЖИ берілгендерді анықтап, алты қолдау табатын есептеу түрінің бірімен қадамдап шешеді. Нәтижені міндетті түрде тексеріңіз.</p>
            </div>
            <ArrowRight className="h-5 w-5 text-primary transition-transform group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 pb-20">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            <History className="h-5 w-5 text-primary" aria-hidden /> Соңғы есептеулер
          </h2>
          {items.length > 0 && (
            <button onClick={clear} data-testid="button-clear-recent" className="text-sm text-muted-foreground hover:text-destructive">Барлығын тазалау</button>
          )}
        </div>
        {items.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-border bg-card p-8 text-center">
            <p className="text-muted-foreground">Әзірге сақталған есеп жоқ. Есептеу бетінде нәтижені «Сақтау» батырмасымен тарихқа қосыңыз.</p>
          </div>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((r) => {
              const c = getCalc(r.calcId);
              if (!c) return null;
              const q = new URLSearchParams({ id: c.id, ...r.inputs }).toString();
              return (
                <li key={r.id} className="group relative rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary/40" data-testid={`card-recent-${r.id}`}>
                  <Link href={`/calculator?${q}`} className="block pr-8" data-testid={`link-recent-${r.id}`}>
                    <p className="text-sm font-semibold">{c.title}</p>
                    <p className="formula mt-1 text-lg text-primary">
                      {c.resultSymbol} = {fmt(r.value, 3)} {c.resultUnit}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{new Date(r.at).toLocaleString("kk-KZ")}</p>
                  </Link>
                  <button onClick={() => remove(r.id)} aria-label="Жазбаны өшіру" data-testid={`button-remove-recent-${r.id}`} className="absolute right-3 top-3 rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
