import { Link } from "wouter";
import { usePageMeta } from "@/components/layout";

export default function NotFound() {
  usePageMeta("Бет табылмады", "Сұралған бет табылмады.");
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="formula text-6xl font-semibold text-primary">404</p>
      <h1 className="font-display mt-4 text-2xl font-bold">Бет табылмады</h1>
      <p className="mt-2 text-muted-foreground">Бұл мекенжай бойынша бет жоқ. Басты бетке оралыңыз.</p>
      <Link href="/" data-testid="link-home" className="mt-6 inline-flex rounded-xl bg-primary px-5 py-3 font-semibold text-primary-foreground">Басты бетке</Link>
    </div>
  );
}
