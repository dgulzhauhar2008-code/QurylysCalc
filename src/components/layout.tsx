import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Calculator, BookOpen, Sigma, Home, Menu, X, Boxes, Sparkles } from "lucide-react";

const NAV: { href: string; label: string; icon: typeof Home; title?: string }[] = [
  { href: "/", label: "Басты бет", icon: Home },
  { href: "/calculator", label: "Есептеулер", icon: Calculator },
  { href: "/formulas", label: "Формулалар", icon: Sigma },
  { href: "/theory", label: "Теория", icon: BookOpen },
  { href: "/ai-analysis", label: "ЖИ талдау", icon: Sparkles, title: "ЖИ арқылы есепті талдау" },
];

export function usePageMeta(title: string, description: string) {
  useEffect(() => {
    document.title = title ? `${title} · QurylysCalc` : "QurylysCalc — құрылыс материалдары есептері";
    let m = document.querySelector('meta[name="description"]');
    if (!m) {
      m = document.createElement("meta");
      m.setAttribute("name", "description");
      document.head.appendChild(m);
    }
    m.setAttribute("content", description);
  }, [title, description]);
}

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 group" data-testid="link-logo" aria-label="QurylysCalc басты беті">
      <span className="relative grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-[0_4px_14px_-4px_hsl(218_88%_42%/.6)] transition-transform group-hover:-rotate-6">
        <Boxes className="h-5 w-5" aria-hidden />
      </span>
      <span className="font-display text-[15px] font-bold text-foreground">
        Qurylys<span className="text-primary">Calc</span>
      </span>
    </Link>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [location]);
  const active = (h: string) => (h === "/" ? location === "/" : location.startsWith(h));

  return (
    <div className="min-h-[100dvh] flex flex-col bg-background">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground">
        Негізгі мазмұнға өту
      </a>
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo />
          <nav className="hidden md:flex items-center gap-1" aria-label="Негізгі навигация">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                data-testid={`link-nav-${n.href.slice(1) || "home"}`}
                aria-current={active(n.href) ? "page" : undefined}
                title={n.title}
                className={`relative flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  active(n.href) ? "text-primary bg-secondary" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <n.icon className="h-4 w-4" aria-hidden />
                {n.label}
              </Link>
            ))}
          </nav>
          <button
            className="md:hidden grid h-10 w-10 place-items-center rounded-lg border border-border bg-card"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Мәзірді жабу" : "Мәзірді ашу"}
            data-testid="button-menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {open && (
          <nav id="mobile-nav" className="md:hidden border-t border-border bg-card px-4 py-3 rise" aria-label="Мобильді навигация">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                data-testid={`link-mobile-${n.href.slice(1) || "home"}`}
                aria-current={active(n.href) ? "page" : undefined}
                title={n.title}
                className={`flex items-center gap-3 rounded-lg px-3 py-3 text-base font-medium ${
                  active(n.href) ? "bg-secondary text-primary" : "text-foreground"
                }`}
              >
                <n.icon className="h-5 w-5" aria-hidden />
                {n.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
      <footer className="border-t border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-8 grid gap-4 md:grid-cols-[1fr_auto] items-start text-sm text-muted-foreground">
          <div>
            <Logo />
            <p className="mt-3 max-w-xl leading-relaxed">
              QurylysCalc — оқу құралы. Нәтижелер білім алуға арналған және инженерлік есеп, сараптама немесе ресми сертификаттау орнына жүрмейді. Нақты жобада қолданыстағы нормативтерді және білікті маманның қорытындысын басшылыққа алыңыз.
            </p>
          </div>
          <p className="formula text-xs">ρ · P · W · R · Rт · С/Ц</p>
        </div>
      </footer>
    </div>
  );
}
