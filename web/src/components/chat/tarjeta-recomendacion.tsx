import Link from "next/link";
import { Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AnilloMatch } from "@/components/mascotas/anillo-match";
import { FotoMascota } from "@/components/mascotas/foto-mascota";
import type { Recomendacion } from "@/lib/chat/esquema";
import { ESPECIE, edadTexto } from "@/lib/catalogo/formato";
import type { MascotaCatalogo } from "@/lib/catalogo/tipos";
import type { ResultadoMatch } from "@/lib/matching/tipos";

export function TarjetaRecomendacion({
  recomendacion,
  resultado,
  puedePostular,
}: {
  recomendacion: Recomendacion;
  resultado: ResultadoMatch<MascotaCatalogo>;
  /** Con riesgo grave no se ofrece postular. */
  puedePostular: boolean;
}) {
  const { mascota, porcentaje, buenMatch } = resultado;
  return (
    <section
      aria-labelledby="titulo-recomendacion"
      className="grid overflow-hidden rounded-3xl bg-card shadow-md ring-2 ring-cta sm:grid-cols-[15rem_1fr]"
    >
      <FotoMascota
        mascota={mascota}
        sizes="(min-width: 640px) 240px, 100vw"
        className="aspect-[4/3] w-full sm:aspect-auto sm:h-full sm:min-h-64"
      />
      <div className="flex flex-col gap-3 p-5">
        <p className="inline-flex items-center gap-2 self-start rounded-full bg-cta px-3 py-1 text-sm font-bold text-cta-foreground">
          <Sparkles className="size-4" aria-hidden />
          La IA te recomienda
        </p>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="titulo-recomendacion" className="text-2xl font-extrabold">
              {mascota.nombre}
            </h2>
            <p className="text-muted-foreground">
              {ESPECIE[mascota.especie]} · {edadTexto(mascota.edadMeses)} · {mascota.albergue.distrito}
            </p>
          </div>
          <AnilloMatch porcentaje={porcentaje} buenMatch={buenMatch} />
        </div>
        <p className="text-lg">«{recomendacion.motivo}»</p>
        <div className="mt-auto flex flex-wrap gap-2">
          {puedePostular && (
            <Link href={`/postular/${mascota.id}`} className={buttonVariants({ variant: "cta" })}>
              Quiero adoptar a {mascota.nombre}
            </Link>
          )}
          <Link href={`/mascota/${mascota.id}`} className={buttonVariants({ variant: "outline" })}>
            Ver ficha
          </Link>
        </div>
      </div>
    </section>
  );
}
