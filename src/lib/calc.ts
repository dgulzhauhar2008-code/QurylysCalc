export type InputDef = {
  key: string;
  symbol: string;
  label: string;
  unit: string;
  example: string;
  hint?: string;
};

export type Step = { title: string; expr: string };

export type CalcResult =
  | { ok: true; value: number; steps: Step[]; interpretation: string }
  | { ok: false; errors: Record<string, string>; general?: string };

export type CalcDef = {
  id: string;
  title: string;
  short: string;
  formula: string;
  resultSymbol: string;
  resultUnit: string;
  description: string;
  symbols: { symbol: string; meaning: string; unit: string }[];
  inputs: InputDef[];
  exampleNote: string;
  keywords: string;
  compute: (v: Record<string, number>) => CalcResult;
};

export function parseNum(raw: string): { value?: number; error?: string } {
  const t = raw.trim().replace(/\s/g, "").replace(",", ".");
  if (t === "") return { error: "Мәнді енгізіңіз" };
  if (!/^[-+]?(\d+\.?\d*|\.\d+)([eE][-+]?\d+)?$/.test(t)) return { error: "Сан форматы қате (мысалы: 12,5 немесе 12.5)" };
  const n = Number(t);
  if (!Number.isFinite(n)) return { error: "Сан шектен тыс үлкен" };
  return { value: n };
}

export function fmt(n: number, digits = 4): string {
  if (!Number.isFinite(n)) return "—";
  const abs = Math.abs(n);
  let s: string;
  if (abs !== 0 && (abs < 1e-4 || abs >= 1e9)) s = n.toExponential(3);
  else s = Number(n.toFixed(digits)).toString();
  return s.replace(".", ",");
}

const pos = (v: number, name: string, e: Record<string, string>, k: string) => {
  if (v <= 0) e[k] = `${name} нөлден үлкен болуы керек`;
};
const nonNeg = (v: number, name: string, e: Record<string, string>, k: string) => {
  if (v < 0) e[k] = `${name} теріс бола алмайды`;
};
const done = (e: Record<string, string>) => Object.keys(e).length > 0;

export const CALCS: CalcDef[] = [
  {
    id: "density",
    title: "Тығыздық",
    short: "Материалдың бірлік көлеміндегі массасы",
    formula: "ρ = m / V",
    resultSymbol: "ρ",
    resultUnit: "кг/м³",
    description:
      "Тығыздық материалдың қаншалықты «ауыр» екенін көрсетеді: 1 м³ көлемге қанша килограмм масса келеді. Үлгінің табиғи күйіндегі көлемі алынса — орташа (көлемдік) тығыздық, кеуексіз абсолютті көлемі алынса — нағыз тығыздық шығады.",
    symbols: [
      { symbol: "ρ", meaning: "тығыздық", unit: "кг/м³" },
      { symbol: "m", meaning: "үлгі массасы", unit: "кг" },
      { symbol: "V", meaning: "үлгі көлемі", unit: "м³" },
    ],
    inputs: [
      { key: "m", symbol: "m", label: "Масса", unit: "кг", example: "4,82", hint: "Құрғақ үлгіні таразыда өлшеңіз" },
      { key: "V", symbol: "V", label: "Көлем", unit: "м³", example: "0,001953", hint: "Кірпіш 250×120×65 мм ≈ 0,001953 м³" },
    ],
    exampleNote: "Толық денелі керамикалық кірпіш: m = 4,82 кг, өлшемі 250×120×65 мм.",
    keywords: "тығыздық масса көлем density кірпіш",
    compute: ({ m, V }) => {
      const e: Record<string, string> = {};
      nonNeg(m, "Масса", e, "m");
      pos(V, "Көлем", e, "V");
      if (done(e)) return { ok: false, errors: e };
      const r = m / V;
      return {
        ok: true,
        value: r,
        steps: [
          { title: "Формула", expr: "ρ = m / V" },
          { title: "Мәндерді қою", expr: `ρ = ${fmt(m)} кг / ${fmt(V, 6)} м³` },
          { title: "Есептеу", expr: `ρ = ${fmt(r, 2)} кг/м³` },
        ],
        interpretation:
          r < 500
            ? "Өте жеңіл материал — жылу оқшаулағыш топқа жақын (газобетон, минералды мақта)."
            : r < 1400
              ? "Жеңіл материал — жеңіл бетон, кеуекті кірпіш аралығы."
              : r < 2000
                ? "Орташа тығыз материал — керамикалық кірпіш, ерітінділер аралығы."
                : r < 2600
                  ? "Тығыз материал — ауыр бетон, табиғи тас аралығы."
                  : "Өте тығыз материал — гранит, металл немесе енгізу қатесін тексеріңіз.",
      };
    },
  },
  {
    id: "porosity",
    title: "Кеуектілік",
    short: "Материал көлеміндегі кеуектердің үлесі",
    formula: "P = (1 − ρбөл / ρнақ) × 100%",
    resultSymbol: "P",
    resultUnit: "%",
    description:
      "Кеуектілік материал көлемінің қанша пайызын бос кеуектер алып жатқанын көрсетеді. Ол орташа (көлемдік) тығыздық пен нағыз (кеуексіз) тығыздықтың арақатынасынан шығады. Кеуектілік беріктікке, су сіңіруге, аязға төзімділікке және жылу өткізгіштікке тікелей әсер етеді.",
    symbols: [
      { symbol: "P", meaning: "жалпы кеуектілік", unit: "%" },
      { symbol: "ρбөл", meaning: "орташа (көлемдік) тығыздық", unit: "кг/м³" },
      { symbol: "ρнақ", meaning: "нағыз тығыздық", unit: "кг/м³" },
    ],
    inputs: [
      { key: "rb", symbol: "ρбөл", label: "Орташа тығыздық", unit: "кг/м³", example: "1720" },
      { key: "rt", symbol: "ρнақ", label: "Нағыз тығыздық", unit: "кг/м³", example: "2650", hint: "Ұнтақталған материалдың пикнометрлік тығыздығы" },
    ],
    exampleNote: "Керамикалық кірпіш: орташа тығыздық 1720 кг/м³, нағыз тығыздық 2650 кг/м³.",
    keywords: "кеуектілік porosity тығыздық нағыз орташа",
    compute: ({ rb, rt }) => {
      const e: Record<string, string> = {};
      nonNeg(rb, "Орташа тығыздық", e, "rb");
      pos(rt, "Нағыз тығыздық", e, "rt");
      if (!done(e) && rb > rt) e.rb = "Орташа тығыздық нағыз тығыздықтан аспауы керек";
      if (done(e)) return { ok: false, errors: e };
      const ratio = rb / rt;
      const r = (1 - ratio) * 100;
      return {
        ok: true,
        value: r,
        steps: [
          { title: "Формула", expr: "P = (1 − ρбөл / ρнақ) × 100%" },
          { title: "Мәндерді қою", expr: `P = (1 − ${fmt(rb)} / ${fmt(rt)}) × 100%` },
          { title: "Қатынас", expr: `ρбөл / ρнақ = ${fmt(ratio, 4)}` },
          { title: "Есептеу", expr: `P = (1 − ${fmt(ratio, 4)}) × 100% = ${fmt(r, 2)}%` },
        ],
        interpretation:
          r < 5
            ? "Кеуектілігі өте төмен — тығыз құрылымды материал (гранит, шыны)."
            : r < 25
              ? "Орташа кеуектілік — ауыр бетон, тығыз кірпіш үшін тән."
              : r < 50
                ? "Едәуір кеуекті — керамикалық кірпіш, жеңіл бетондар."
                : "Жоғары кеуекті — жылу оқшаулағыш материалдарға тән.",
      };
    },
  },
  {
    id: "absorption",
    title: "Массалық су сіңіру",
    short: "Сумен қаныққан үлгінің масса өсімі",
    formula: "W = (mқан − mқұр) / mқұр × 100%",
    resultSymbol: "W",
    resultUnit: "%",
    description:
      "Су сіңіру — материалдың кеуектеріне су сіңіріп, ұстап тұру қабілеті. Үлгі тұрақты массаға дейін кептіріліп өлшенеді, содан кейін сумен қанықтырылып қайта өлшенеді. Масса өсімінің құрғақ массаға қатынасы — массалық су сіңіру.",
    symbols: [
      { symbol: "W", meaning: "массалық су сіңіру", unit: "%" },
      { symbol: "mқан", meaning: "сумен қаныққан үлгі массасы", unit: "г" },
      { symbol: "mқұр", meaning: "құрғақ үлгі массасы", unit: "г" },
    ],
    inputs: [
      { key: "ms", symbol: "mқан", label: "Қаныққан масса", unit: "г", example: "3940" },
      { key: "md", symbol: "mқұр", label: "Құрғақ масса", unit: "г", example: "3500", hint: "105–110 °C-та тұрақты массаға дейін кептірілген" },
    ],
    exampleNote: "Керамикалық кірпіш: құрғақ 3500 г, 48 сағат суда ұсталғаннан кейін 3940 г.",
    keywords: "су сіңіру water absorption қаныққан құрғақ масса",
    compute: ({ ms, md }) => {
      const e: Record<string, string> = {};
      nonNeg(ms, "Қаныққан масса", e, "ms");
      pos(md, "Құрғақ масса", e, "md");
      if (!done(e) && ms < md) e.ms = "Қаныққан масса құрғақ массадан кем болмауы керек";
      if (done(e)) return { ok: false, errors: e };
      const d = ms - md;
      const r = (d / md) * 100;
      return {
        ok: true,
        value: r,
        steps: [
          { title: "Формула", expr: "W = (mқан − mқұр) / mқұр × 100%" },
          { title: "Сіңген су массасы", expr: `mқан − mқұр = ${fmt(ms)} − ${fmt(md)} = ${fmt(d)} г` },
          { title: "Мәндерді қою", expr: `W = ${fmt(d)} / ${fmt(md)} × 100%` },
          { title: "Есептеу", expr: `W = ${fmt(r, 2)}%` },
        ],
        interpretation:
          r < 6
            ? "Төмен су сіңіру — тығыз құрылым, аязға төзімділігі жақсы болуы ықтимал."
            : r <= 14
              ? "Керамикалық кірпіш үшін әдеттегі аралық (шамамен 6–14%)."
              : "Жоғары су сіңіру — сыртқы қабырға мен ылғалды жағдайда абай болу керек.",
      };
    },
  },
  {
    id: "strength",
    title: "Сығылуға беріктік",
    short: "Бұзушы күштің қима ауданына қатынасы",
    formula: "R = F / A  →  R = 10·F / A",
    resultSymbol: "R",
    resultUnit: "МПа",
    description:
      "Сығылуға беріктік шегі — үлгіні бұзатын ең үлкен күштің оның жүктелген қима ауданына қатынасы. Күш кН-мен, аудан см²-мен берілсе: 1 кН/см² = 10 МПа, сондықтан R = 10·F / A (МПа).",
    symbols: [
      { symbol: "R", meaning: "сығылуға беріктік шегі", unit: "МПа" },
      { symbol: "F", meaning: "бұзушы күш", unit: "кН" },
      { symbol: "A", meaning: "жүктелген қима ауданы", unit: "см²" },
    ],
    inputs: [
      { key: "F", symbol: "F", label: "Бұзушы күш", unit: "кН", example: "562,5", hint: "Пресс көрсеткен ең үлкен күш" },
      { key: "A", symbol: "A", label: "Қима ауданы", unit: "см²", example: "225", hint: "15×15 см текше үшін 225 см²" },
    ],
    exampleNote: "Бетон текшесі 150×150×150 мм, пресс 562,5 кН күште бұзылды.",
    keywords: "беріктік strength сығылу күш аудан бетон текше МПа",
    compute: ({ F, A }) => {
      const e: Record<string, string> = {};
      nonNeg(F, "Күш", e, "F");
      pos(A, "Аудан", e, "A");
      if (done(e)) return { ok: false, errors: e };
      const q = F / A;
      const r = 10 * q;
      return {
        ok: true,
        value: r,
        steps: [
          { title: "Формула", expr: "R = F / A" },
          { title: "Бірлік түрлендіру", expr: "1 кН/см² = 1000 Н / 0,0001 м² = 10 МПа  →  R = 10·F / A" },
          { title: "Мәндерді қою", expr: `R = 10 × ${fmt(F)} кН / ${fmt(A)} см²` },
          { title: "Аралық мән", expr: `F / A = ${fmt(q, 4)} кН/см²` },
          { title: "Есептеу", expr: `R = ${fmt(r, 2)} МПа` },
        ],
        interpretation:
          r < 10
            ? "Төмен беріктік — жеңіл бетондар, газобетон, әлсіз кірпіш."
            : r < 30
              ? "Орташа беріктік — B15–B22,5 кластары аралығындағы бетон немесе М100–М300 кірпіш."
              : r < 60
                ? "Жоғары беріктік — B25–B45 аралығындағы құрылымдық бетон."
                : "Өте жоғары беріктік — арнайы бетондар немесе табиғи тас.",
      };
    },
  },
  {
    id: "thermal",
    title: "Термиялық кедергі",
    short: "Қабаттың жылу өтуіне кедергісі",
    formula: "Rт = δ / λ",
    resultSymbol: "Rт",
    resultUnit: "м²·К/Вт",
    description:
      "Термиялық кедергі бір қабат материалдың жылу ағынына қаншалықты кедергі келтіретінін көрсетеді. Қабат неғұрлым қалың және жылу өткізгіштік коэффициенті неғұрлым төмен болса, кедергі соғұрлым жоғары.",
    symbols: [
      { symbol: "Rт", meaning: "термиялық кедергі", unit: "м²·К/Вт" },
      { symbol: "δ", meaning: "қабат қалыңдығы", unit: "м" },
      { symbol: "λ", meaning: "жылу өткізгіштік коэффициенті", unit: "Вт/(м·К)" },
    ],
    inputs: [
      { key: "d", symbol: "δ", label: "Қабат қалыңдығы", unit: "м", example: "0,38", hint: "1,5 кірпіш қалау ≈ 0,38 м" },
      { key: "l", symbol: "λ", label: "Жылу өткізгіштік", unit: "Вт/(м·К)", example: "0,56" },
    ],
    exampleNote: "Керамикалық кірпіш қабырға: δ = 0,38 м, λ = 0,56 Вт/(м·К).",
    keywords: "жылу термиялық кедергі thermal resistance қалыңдық өткізгіштік",
    compute: ({ d, l }) => {
      const e: Record<string, string> = {};
      nonNeg(d, "Қалыңдық", e, "d");
      pos(l, "Жылу өткізгіштік", e, "l");
      if (done(e)) return { ok: false, errors: e };
      const r = d / l;
      return {
        ok: true,
        value: r,
        steps: [
          { title: "Формула", expr: "Rт = δ / λ" },
          { title: "Мәндерді қою", expr: `Rт = ${fmt(d)} м / ${fmt(l)} Вт/(м·К)` },
          { title: "Бірліктер", expr: "м / (Вт/(м·К)) = м²·К/Вт" },
          { title: "Есептеу", expr: `Rт = ${fmt(r, 3)} м²·К/Вт` },
        ],
        interpretation:
          r < 1
            ? "Бір қабат ретінде кедергі аз — суық климатта қосымша жылу оқшаулау қажет болуы мүмкін."
            : r < 2.5
              ? "Орташа кедергі — көп жағдайда оқшаулағыш қабатпен толықтырылады."
              : "Жоғары кедергі — жылу оқшаулау тұрғысынан тиімді қабат.",
      };
    },
  },
  {
    id: "wc",
    title: "Су-цемент қатынасы",
    short: "Қоспадағы су мен цемент массаларының қатынасы",
    formula: "С/Ц = mсу / mцем",
    resultSymbol: "С/Ц",
    resultUnit: "",
    description:
      "Су-цемент қатынасы (С/Ц) — бетон беріктігін анықтайтын басты технологиялық көрсеткіш. Цементтің гидратациясына оның массасының шамамен 0,23–0,25 бөлігіндей су жеткілікті, ал қалған су қоспаның жұмсақтығы үшін қосылады және кейін кеуек қалдырады.",
    symbols: [
      { symbol: "С/Ц", meaning: "су-цемент қатынасы", unit: "өлшемсіз" },
      { symbol: "mсу", meaning: "су массасы", unit: "кг" },
      { symbol: "mцем", meaning: "цемент массасы", unit: "кг" },
    ],
    inputs: [
      { key: "w", symbol: "mсу", label: "Су массасы", unit: "кг", example: "185" },
      { key: "c", symbol: "mцем", label: "Цемент массасы", unit: "кг", example: "370" },
    ],
    exampleNote: "1 м³ бетон қоспасы: 370 кг цемент, 185 кг су.",
    keywords: "су цемент қатынасы water cement ratio бетон қоспа",
    compute: ({ w, c }) => {
      const e: Record<string, string> = {};
      nonNeg(w, "Су массасы", e, "w");
      pos(c, "Цемент массасы", e, "c");
      if (done(e)) return { ok: false, errors: e };
      const r = w / c;
      return {
        ok: true,
        value: r,
        steps: [
          { title: "Формула", expr: "С/Ц = mсу / mцем" },
          { title: "Мәндерді қою", expr: `С/Ц = ${fmt(w)} кг / ${fmt(c)} кг` },
          { title: "Есептеу", expr: `С/Ц = ${fmt(r, 3)}` },
          { title: "Кері қатынас", expr: `Ц/С = ${fmt(c / (w || NaN), 3)}` },
        ],
        interpretation:
          r < 0.3
            ? "Өте төмен С/Ц — қоспа қатаң, пластификаторсыз тығыздау қиын."
            : r <= 0.5
              ? "Жоғары беріктікке және ұзақ мерзімділікке қолайлы аралық."
              : r <= 0.65
                ? "Жалпы мақсаттағы бетонға тән аралық."
                : "Жоғары С/Ц — беріктік пен су өткізбеушілік төмендейді.",
      };
    },
  },
];

export const getCalc = (id: string | null) => CALCS.find((c) => c.id === id);
