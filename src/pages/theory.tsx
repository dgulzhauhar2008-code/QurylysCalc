import { useMemo } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { AlertTriangle, ArrowRight, CheckCircle2, BookOpen } from "lucide-react";
import { usePageMeta } from "@/components/layout";
import { LESSONS, getLesson } from "@/lib/theory";
import { getCalc } from "@/lib/calc";

export default function TheoryPage() {
  const search = useSearch();
  const [, setLocation] = useLocation();
  const topic = useMemo(() => new URLSearchParams(search).get("topic") ?? LESSONS[0].id, [search]);
  const lesson = getLesson(topic) ?? LESSONS[0];
  const idx = LESSONS.indexOf(lesson);
  const next = LESSONS[(idx + 1) % LESSONS.length];
  usePageMeta(`Теория: ${lesson.title}`, `${lesson.title} — анықтама, қасиеттер, қолданылуы және сақтық шаралары. QurylysCalc оқу материалы.`);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 md:py-14">
      <header className="rise">
        <p className="text-sm font-semibold text-primary">Теория</p>
        <h1 className="font-display mt-2 text-3xl md:text-4xl font-bold">Материалтану сабақтары</h1>
      </header>
      <div className="mt-8 grid gap-8 lg:grid-cols-[250px_1fr]">
        <nav aria-label="Сабақтар" className="lg:sticky lg:top-24 self-start flex lg:flex-col gap-2 overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0 pb-2">
          {LESSONS.map((l, i) => {
            const on = l.id === lesson.id;
            return (
              <button key={l.id} onClick={() => setLocation(`/theory?topic=${l.id}`)} aria-current={on ? "page" : undefined} data-testid={`button-topic-${l.id}`}
                className={`shrink-0 flex items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition ${on ? "bg-primary text-primary-foreground" : "bg-card border border-border hover:border-primary/40"}`}>
                <span className={`formula grid h-7 w-7 shrink-0 place-items-center rounded-md text-xs ${on ? "bg-primary-foreground/15" : "bg-secondary text-primary"}`}>{String(i + 1).padStart(2, "0")}</span>
                <span className="whitespace-nowrap lg:whitespace-normal">{l.title}</span>
              </button>
            );
          })}
        </nav>

        <article key={lesson.id} className="rise min-w-0" data-testid={`article-${lesson.id}`}>
          <h2 className="font-display text-2xl md:text-3xl font-bold">{lesson.title}</h2>
          <p className="mt-3 text-lg text-muted-foreground leading-relaxed">{lesson.lead}</p>

          <div className="mt-6 rounded-2xl border-l-4 border-primary bg-secondary/70 p-5">
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-primary">Анықтама</p>
            <p className="mt-2 leading-relaxed">{lesson.definition}</p>
          </div>

          {lesson.sections.map((s) => (
            <section key={s.heading} className="mt-8">
              <h3 className="font-display text-lg font-bold">{s.heading}</h3>
              {s.paragraphs.map((p, i) => (
                <p key={i} className="mt-3 leading-[1.75] text-foreground/85 max-w-[70ch]">{p}</p>
              ))}
            </section>
          ))}

          <section className="mt-10">
            <h3 className="font-display text-lg font-bold">Негізгі көрсеткіштер</h3>
            <dl className="mt-3 grid gap-2 sm:grid-cols-2">
              {lesson.properties.map((p) => (
                <div key={p.name} className="rounded-xl border border-border bg-card px-4 py-3">
                  <dt className="text-xs text-muted-foreground">{p.name}</dt>
                  <dd className="formula mt-0.5 font-semibold text-primary">{p.value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-2 text-xs text-muted-foreground">Мәндер шамамен берілген, нақты өнім үшін стандарт пен өндіруші деректерін қараңыз.</p>
          </section>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            <section className="rounded-2xl border border-border bg-card p-5">
              <h3 className="font-display font-bold flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-primary" aria-hidden /> Қолданылуы</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {lesson.uses.map((u) => <li key={u} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />{u}</li>)}
              </ul>
            </section>
            <section className="rounded-2xl border border-[hsl(38_80%_70%)] bg-[hsl(42_90%_96%)] p-5">
              <h3 className="font-display font-bold flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-[hsl(30_85%_40%)]" aria-hidden /> Сақтық шаралары</h3>
              <ul className="mt-3 space-y-2 text-sm">
                {lesson.cautions.map((u) => <li key={u} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[hsl(30_85%_45%)]" />{u}</li>)}
              </ul>
            </section>
          </div>

          <section className="mt-10 rounded-2xl bg-[hsl(220_70%_22%)] p-6 text-white relative overflow-hidden">
            <div className="absolute inset-0 blueprint-dark" aria-hidden />
            <div className="relative">
              <h3 className="font-display font-bold">Тәжірибеде есептеп көріңіз</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {lesson.related.map((id) => {
                  const c = getCalc(id);
                  return c ? (
                    <Link key={id} href={`/calculator?id=${id}`} data-testid={`link-try-${id}`} className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-sm font-semibold hover:bg-white/20 transition">
                      <span className="formula">{c.formula.split("→")[0]}</span> <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  ) : null;
                })}
              </div>
            </div>
          </section>

          <button onClick={() => setLocation(`/theory?topic=${next.id}`)} data-testid="button-next-lesson" className="group mt-8 flex w-full items-center justify-between rounded-2xl border border-border bg-card p-5 text-left hover:border-primary/40 transition">
            <span>
              <span className="text-xs text-muted-foreground flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5" aria-hidden /> Келесі сабақ</span>
              <span className="font-display mt-1 block font-bold">{next.title}</span>
            </span>
            <ArrowRight className="h-5 w-5 text-primary transition-transform group-hover:translate-x-1" aria-hidden />
          </button>
        </article>
      </div>
    </div>
  );
}
