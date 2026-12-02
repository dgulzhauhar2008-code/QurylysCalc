import { useMemo, useState } from "react";
import { Link } from "wouter";
import { Search, Bookmark, BookmarkCheck, ArrowRight, X } from "lucide-react";
import { usePageMeta } from "@/components/layout";
import { CALCS } from "@/lib/calc";
import { useSavedFormulas } from "@/lib/storage";

export default function FormulasPage() {
  usePageMeta("Формулалар кітапханасы", "Құрылыс материалдарының негізгі формулалары: тығыздық, кеуектілік, су сіңіру, беріктік, термиялық кедергі, су-цемент қатынасы.");
  const [q, setQ] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const { ids, toggle } = useSavedFormulas();

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return CALCS.filter((c) => (!onlySaved || ids.includes(c.id)) && (!t || `${c.title} ${c.formula} ${c.description} ${c.keywords} ${c.symbols.map((s) => s.meaning + " " + s.symbol).join(" ")}`.toLowerCase().includes(t)));
  }, [q, onlySaved, ids]);

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-10 md:py-14">
      <header className="rise">
        <p className="text-sm font-semibold text-primary">Анықтамалық</p>
        <h1 className="font-display mt-2 text-3xl md:text-4xl font-bold">Формулалар кітапханасы</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">Әр формуланың мағынасы, белгілері мен өлшем бірліктері. Бетбелгімен маңыздыларын сақтап қойыңыз.</p>
      </header>

      <div className="mt-8 flex flex-col sm:flex-row gap-3">
        <label className="relative flex-1">
          <span className="sr-only">Формулаларды іздеу</span>
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Іздеу: тығыздық, беріктік, цемент..."
            data-testid="input-search"
            className="w-full rounded-xl border border-input bg-card py-3 pl-11 pr-10 outline-none focus:border-primary focus:ring-4 focus:ring-primary/15"
          />
          {q && (
            <button onClick={() => setQ("")} aria-label="Іздеуді тазалау" data-testid="button-clear-search" className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
        </label>
        <button
          onClick={() => setOnlySaved((s) => !s)}
          aria-pressed={onlySaved}
          data-testid="button-filter-saved"
          className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${onlySaved ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/40"}`}
        >
          <BookmarkCheck className="h-4 w-4" aria-hidden /> Сақталғандар ({ids.length})
        </button>
      </div>

      {list.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-card p-10 text-center">
          <p className="font-display text-lg font-bold">Ештеңе табылмады</p>
          <p className="mt-2 text-sm text-muted-foreground">{onlySaved && !q ? "Сақталған формулалар әлі жоқ." : "Басқа сөзбен іздеп көріңіз."}</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {list.map((c, i) => {
            const saved = ids.includes(c.id);
            return (
              <article key={c.id} className="rise flex flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40" style={{ animationDelay: `${i * 50}ms` }} data-testid={`card-formula-${c.id}`}>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-display text-xl font-bold">{c.title}</h2>
                  <button onClick={() => toggle(c.id)} aria-pressed={saved} aria-label={saved ? "Бетбелгіден алып тастау" : "Бетбелгіге сақтау"} data-testid={`button-save-${c.id}`} className={`rounded-lg p-2 transition ${saved ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>
                    {saved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                </div>
                <div className="mt-4 rounded-xl bg-secondary px-4 py-3">
                  <p className="formula text-lg text-primary">{c.formula}</p>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{c.description}</p>
                <dl className="mt-4 divide-y divide-border border-y border-border">
                  {c.symbols.map((s) => (
                    <div key={s.symbol} className="grid grid-cols-[60px_1fr_auto] gap-3 py-2 text-sm">
                      <dt className="formula font-semibold text-primary">{s.symbol}</dt>
                      <dd>{s.meaning}</dd>
                      <dd className="formula text-muted-foreground">{s.unit}</dd>
                    </div>
                  ))}
                </dl>
                <Link href={`/calculator?id=${c.id}`} data-testid={`link-calc-${c.id}`} className="group mt-5 inline-flex items-center gap-2 self-start rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">
                  Есептеуге өту <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
