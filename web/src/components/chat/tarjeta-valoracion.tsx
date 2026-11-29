import { Check, Lightbulb, Sparkles, TriangleAlert } from "lucide-react";
import type { Valoracion } from "@/lib/chat/esquema";

const PREPARACION: Record<Valoracion["preparacion"], string> = {
  alta: "Preparación alta",
  media: "Preparación media",
  baja: "Preparación en camino",
};

export function TarjetaValoracion({ valoracion }: { valoracion: Valoracion }) {
  const { preparacion, resumen, fortalezas, aCuidar, consejo } = valoracion;
  return (
    <section aria-labelledby="titulo-valoracion" className="rounded-3xl bg-card p-5 shadow-sm ring-2 ring-primary/20">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex size-11 rotate-3 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
          <Sparkles className="size-6" aria-hidden />
        </span>
        <div>
          <h2 id="titulo-valoracion" className="text-lg font-bold">
            Lo que la IA ve en ti
          </h2>
          <p className="text-sm text-muted-foreground">Según toda tu conversación</p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 font-bold text-primary sm:ml-auto">
          {PREPARACION[preparacion]}
        </span>
      </div>

      <p className="mt-4">{resumen}</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {fortalezas.length > 0 && (
          <div>
            <h3 className="font-bold">Tus fortalezas</h3>
            <ul className="mt-1 flex flex-col gap-1.5">
              {fortalezas.map((texto) => (
                <li key={texto} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  {texto}
                </li>
              ))}
            </ul>
          </div>
        )}
        {aCuidar.length > 0 && (
          <div>
            <h3 className="font-bold">Para tener en cuenta</h3>
            <ul className="mt-1 flex flex-col gap-1.5">
              {aCuidar.map((texto) => (
                <li key={texto} className="flex gap-2">
                  <TriangleAlert className="mt-0.5 size-4 shrink-0 text-cta-foreground" aria-hidden />
                  {texto}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <p className="mt-4 flex gap-2 rounded-2xl bg-naranja-suave px-4 py-3">
        <Lightbulb className="mt-0.5 size-5 shrink-0 text-cta-foreground" aria-hidden />
        <span>
          <strong>Consejo:</strong> {consejo}
        </span>
      </p>
    </section>
  );
}
