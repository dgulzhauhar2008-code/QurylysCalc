import { useRef, useState } from "react";
import { Link } from "wouter";
import { AlertTriangle, ArrowRight, Calculator, Loader2, RotateCcw, Sparkles, HelpCircle, Info } from "lucide-react";
import { useAnalyzeProblem } from "@workspace/api-client-react";
import type { ProblemAnalysis } from "@workspace/api-client-react";
import { usePageMeta } from "@/components/layout";
import { CALCS, getCalc, fmt } from "@/lib/calc";

const EXAMPLES = [
  "Кірпіштің массасы 4,82 кг, көлемі 1953 см³. Кірпіштің орташа тығыздығын анықтаңыз.",
  "Бетон үлгісінің қима ауданы 225 см², бұзушы күші 562,5 кН. Сығылуға беріктік шегін табыңыз.",
  "Құрғақ үлгінің массасы 3500 г, суға қанықтырылғаннан кейін 3940 г болды. Массалық су сіңіруді есептеңіз.",
  "Бетон қоспасында 370 кг цемент және 185 кг су бар. Су-цемент қатынасын анықтаңыз.",
];

function buildCalcUrl(r: ProblemAnalysis): string | null {
  if (r.status !== "solved") return null;
  const c = getCalc(r.calculatorId);
  if (!c) return null;
  const q = new URLSearchParams({ id: c.id });
  for (const inp of c.inputs) {
    const g = r.given.find((x) => x.key === inp.key);
    if (!g || typeof g.normalizedValue !== "number" || !Number.isFinite(g.normalizedValue)) return null;
    q.set(inp.key, String(g.normalizedValue).replace(".", ","));
  }
  return `/calculator?${q.toString()}`;
}

function errorText(err: unknown): string {
  const s = (err as { status?: number })?.status;
  if (s === 400) return "Сұраныс қате: мәтін 10–4000 таңба аралығында болуы керек.";
  if (s === 429) return "Сұраныс тым жиі жіберілді. Біраз күтіп, қайталаңыз.";
  if (s && s >= 500) return "Серверде қате орын алды. Кейінірек қайталап көріңіз.";
  return "Талдау орындалмады. Желі байланысын тексеріп, қайталаңыз.";
}

export default function AiAnalysisPage() {
  usePageMeta("ЖИ арқылы есепті талдау", "Есеп шартын ЖИ арқылы талдау: берілгендерді анықтау, формуланы таңдау және қадамдап шешу.");
  const [text, setText] = useState("");
  const [result, setResult] = useState<ProblemAnalysis | null>(null);
  const [error, setError] = useState<unknown>(null);
  const reqId = useRef(0);
  const mutation = useAnalyzeProblem();
  const [pending, setPending] = useState(false);

  const trimmed = text.trim();
  const valid = trimmed.length >= 10 && trimmed.length <= 4000;

  const run = () => {
    if (!valid || pending) return;
    const id = ++reqId.current;
    setResult(null);
    setError(null);
    setPending(true);
    mutation.mutate(
      { data: { text: trimmed } },
      {
        onSuccess: (r) => { if (id === reqId.current) { setResult(r); setPending(false); } },
        onError: (e) => { if (id === reqId.current) { setError(e); setPending(false); } },
      },
    );
  };

  const invalidate = () => {
    reqId.current++;
    setResult(null);
    setError(null);
    setPending(false);
  };

  const onEdit = (v: string) => { setText(v); if (result || error || pending) invalidate(); };
  const reset = () => { setText(""); invalidate(); mutation.reset(); };

  const calcUrl = result ? buildCalcUrl(result) : null;
  const solved = result?.status === "solved" && typeof result.answer === "number" && Number.isFinite(result.answer);

  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-72 blueprint" aria-hidden />
      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 py-10 md:py-14">
        <p className="rise inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card px-3 py-1 text-xs font-semibold text-primary">
          <Sparkles className="h-3.5 w-3.5" aria-hidden /> Тәжірибелік мүмкіндік
        </p>
        <h1 className="rise font-display mt-4 text-3xl sm:text-4xl font-bold" data-testid="text-page-title">ЖИ арқылы есепті талдау</h1>
        <p className="rise mt-3 max-w-2xl text-muted-foreground leading-relaxed">
          Есеп шартын қазақ тілінде жазыңыз. ЖИ берілгендерді анықтап, бірліктерді түрлендіреді, формуланы таңдайды және шешуді қадамдап көрсетеді.
        </p>

        <div className="mt-6 rounded-2xl border border-dashed border-primary/30 bg-secondary/50 p-5" data-testid="block-scope">
          <p className="flex items-center gap-2 text-sm font-semibold"><Info className="h-4 w-4 text-primary" aria-hidden /> Тек осы алты есептеу түрі қолдау табады:</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {CALCS.map((c) => (
              <li key={c.id} className="rounded-md bg-card border border-border px-2.5 py-1 text-xs">
                <span className="font-medium">{c.title}</span> <span className="formula text-primary">{c.formula.split("→")[0].trim()}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">Басқа тақырыптағы есептер шешілмейді — мұндай жағдайда жүйе түсініктеме сұрайды немесе қолдау жоқ екенін хабарлайды.</p>
        </div>

        <form className="mt-6 rounded-2xl border border-border bg-card p-5 md:p-6" onSubmit={(e) => { e.preventDefault(); run(); }}>
          <label htmlFor="problem" className="text-sm font-semibold">Есеп шарты</label>
          <textarea
            id="problem"
            value={text}
            onChange={(e) => onEdit(e.target.value)}
            rows={6}
            maxLength={4000}
            placeholder="Мысалы: Кірпіштің массасы 4,82 кг, көлемі 1953 см³. Тығыздығын табыңыз."
            className="mt-2 w-full resize-y rounded-xl border border-input bg-background p-3 text-base leading-relaxed outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
            aria-describedby="problem-hint"
            data-testid="input-problem"
          />
          <p id="problem-hint" className="mt-1 text-xs text-muted-foreground">{trimmed.length} / 4000 таңба · кемінде 10 таңба</p>

          <div className="mt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Мысалдар</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {EXAMPLES.map((ex, i) => (
                <button type="button" key={i} onClick={() => onEdit(ex)} data-testid={`button-example-${i}`}
                  className="rounded-lg border border-border bg-background p-3 text-left text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
                  {ex}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button type="submit" disabled={!valid || pending} data-testid="button-analyze"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0">
              {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Sparkles className="h-4 w-4" aria-hidden />}
              {pending ? "Талдануда..." : "Талдау"}
            </button>
            <button type="button" onClick={reset} disabled={!text && !result && !error} data-testid="button-reset"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-5 py-3 font-semibold transition-colors hover:border-primary/40 disabled:opacity-50">
              <RotateCcw className="h-4 w-4" aria-hidden /> Тазалау
            </button>
          </div>
        </form>

        <div aria-live="polite" className="mt-6">
          {pending && (
            <div className="rise rounded-2xl border border-border bg-card p-6 space-y-3" data-testid="status-loading">
              <p className="text-sm text-muted-foreground">Есеп шарты талдануда, бірнеше секунд күтіңіз...</p>
              {[70, 90, 55].map((w) => <div key={w} className="h-4 animate-pulse rounded bg-muted" style={{ width: `${w}%` }} />)}
            </div>
          )}

          {!!error && !pending && (
            <div className="rise rounded-2xl border border-destructive/30 bg-destructive/5 p-5" role="alert" data-testid="status-error">
              <p className="flex items-center gap-2 font-semibold text-destructive"><AlertTriangle className="h-4 w-4" aria-hidden /> {errorText(error)}</p>
              <button onClick={run} disabled={!valid} data-testid="button-retry" className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold hover:border-primary/40">
                <RotateCcw className="h-4 w-4" aria-hidden /> Қайталау
              </button>
            </div>
          )}

          {result && !pending && (
            <div className="rise space-y-4" data-testid="block-result">
              {!solved ? (
                <div className="rounded-2xl border border-amber-300/60 bg-amber-50 p-5" data-testid="status-clarification">
                  <p className="flex items-center gap-2 font-semibold"><HelpCircle className="h-4 w-4 text-amber-600" aria-hidden />
                    {result.status === "unsupported" ? "Бұл есеп түрі қолдау таппайды" : "Қосымша мәлімет қажет"}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed">{result.clarification || result.explanation || "Есеп шартын нақтылап, қайта жіберіңіз."}</p>
                </div>
              ) : (
                <div className="rounded-2xl bg-[hsl(220_70%_22%)] p-6 text-[hsl(210_80%_94%)] relative overflow-hidden">
                  <div className="absolute inset-0 blueprint-dark" aria-hidden />
                  <div className="relative">
                    <p className="text-[11px] uppercase tracking-[.18em] text-[hsl(205_80%_75%)]">{result.title}</p>
                    <p className="formula mt-2 text-[hsl(205_80%_75%)]" data-testid="text-formula">{result.formula}</p>
                    <p className="formula mt-3 text-3xl font-semibold text-white" data-testid="text-answer">{fmt(result.answer as number, 3)} {result.unit}</p>
                  </div>
                </div>
              )}

              {result.given.length > 0 && (
                <div className="rounded-2xl border border-border bg-card p-5">
                  <h2 className="font-display text-lg font-bold">Берілгендер</h2>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead><tr className="text-left text-xs text-muted-foreground">
                        <th className="py-2 pr-3 font-medium">Шама</th><th className="py-2 pr-3 font-medium">Мәтінде</th><th className="py-2 font-medium">Есептеуге</th>
                      </tr></thead>
                      <tbody>
                        {result.given.map((g, i) => (
                          <tr key={i} className="border-t border-border" data-testid={`row-given-${g.key}`}>
                            <td className="py-2 pr-3"><span className="font-medium">{g.label}</span> <span className="formula text-xs text-muted-foreground">({g.key})</span>
                              {g.source && <p className="text-xs text-muted-foreground">«{g.source}»</p>}</td>
                            <td className="formula py-2 pr-3">{fmt(g.value, 6)} {g.unit}</td>
                            <td className="formula py-2 text-primary">{fmt(g.normalizedValue, 6)} {g.normalizedUnit}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {solved && result.steps.length > 0 && (
                <div className="rounded-2xl border border-border bg-card p-5">
                  <h2 className="font-display text-lg font-bold">Шешу қадамдары</h2>
                  <ol className="mt-3 space-y-3">
                    {result.steps.map((s, i) => (
                      <li key={i} className="flex gap-3" data-testid={`step-${i}`}>
                        <span className="formula grid h-7 w-7 shrink-0 place-items-center rounded-md bg-secondary text-xs text-primary">{String(i + 1).padStart(2, "0")}</span>
                        <div><p className="text-sm font-semibold">{s.title}</p><p className="formula text-sm text-muted-foreground break-words">{s.expr}</p></div>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {solved && result.explanation && (
                <div className="rounded-2xl border border-border bg-card p-5">
                  <h2 className="font-display text-lg font-bold">Түсіндірме</h2>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground" data-testid="text-explanation">{result.explanation}</p>
                </div>
              )}

              {calcUrl && (
                <Link href={calcUrl} data-testid="link-to-calculator" className="group inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5">
                  <Calculator className="h-4 w-4" aria-hidden /> Калькуляторға ауыстыру
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              )}
            </div>
          )}
        </div>

        <p className="mt-8 flex gap-2 rounded-xl border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground" data-testid="text-ai-warning">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden />
          ЖИ қателесуі мүмкін. Нәтиже тек оқу мақсатына арналған: берілгендерді, бірліктерді және есептеуді қолмен немесе калькулятор арқылы міндетті түрде тексеріңіз.
        </p>
      </div>
    </div>
  );
}
