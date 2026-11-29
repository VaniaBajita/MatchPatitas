import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { FotoMascota } from "@/components/mascotas/foto-mascota";
import { MASCOTAS, buscarMascota } from "@/lib/catalogo/demo";
import { ENERGIA, ESPECIE, TAMANO, edadTexto } from "@/lib/catalogo/formato";
import type { MascotaCatalogo } from "@/lib/catalogo/tipos";
import type { Convivencia, Especie } from "@/lib/matching/tipos";
import { cn } from "@/lib/utils";

const CONVIVE: Record<Convivencia, string> = { si: "Sí", no: "No", desconocido: "Aún no se sabe" };
const NINOS: Record<MascotaCatalogo["aptaNinos"], string> = {
  si: "Sí",
  mayores_de_6: "Con niños de 6 años o más",
  no: "No",
  desconocido: "Aún no se sabe",
};
const CON: Record<Especie, string> = { perro: "Con perros", gato: "Con gatos", conejo: "Con conejos" };

export function generateStaticParams() {
  return MASCOTAS.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/mascota/[id]">): Promise<Metadata> {
  const mascota = buscarMascota((await params).id);
  if (!mascota) return {};
  return {
    title: `${mascota.nombre} busca un hogar · MatchPatitas`,
    description: mascota.descripcion,
  };
}

export default async function PaginaMascota({ params }: PageProps<"/mascota/[id]">) {
  const mascota = buscarMascota((await params).id);
  if (!mascota) notFound();

  const { nombre, albergue, unDia, debesSaber } = mascota;
  const otrasFotos = mascota.fotos.slice(1);

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-6">
      <Link href="/chat" className={cn(buttonVariants({ variant: "ghost" }), "self-start")}>
        <ArrowLeft data-icon="inline-start" aria-hidden />
        Volver
      </Link>

      <div className="flex flex-col gap-2">
        <FotoMascota
          mascota={mascota}
          prioridad
          sizes="(min-width: 672px) 640px, 100vw"
          className="aspect-[4/3] w-full rounded-xl"
        />
        {otrasFotos.length > 0 && (
          <div className="flex gap-2 overflow-x-auto">
            {otrasFotos.map((foto) => (
              <FotoMascota key={foto} mascota={mascota} foto={foto} sizes="96px" className="size-24 shrink-0 rounded-lg" />
            ))}
          </div>
        )}
      </div>

      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-bold">{nombre}</h1>
        <p className="text-muted-foreground">
          {ESPECIE[mascota.especie]} · {mascota.sexo === "macho" ? "Macho" : "Hembra"} · {edadTexto(mascota.edadMeses)}
        </p>
        <p className="flex flex-wrap items-center gap-2">
          {albergue.nombre} · {albergue.distrito}
          {albergue.verificado && (
            <Badge variant="secondary">
              <ShieldCheck data-icon="inline-start" aria-hidden />
              Verificado
            </Badge>
          )}
        </p>
      </header>

      <p>{mascota.descripcion}</p>

      <div className="flex flex-wrap gap-2">
        <Badge variant="outline">Tamaño adulto: {TAMANO[mascota.tamanoAdulto]}</Badge>
        <Badge variant="outline">Energía: {ENERGIA[mascota.energia]}</Badge>
        <Badge variant="outline">Puede quedarse sin compañía hasta {mascota.horasSolaMax} h</Badge>
      </div>

      {debesSaber && (
        <p className="rounded-lg bg-cta/15 px-3 py-2">
          <strong>Debes saber:</strong> {debesSaber}
        </p>
      )}

      {unDia && (
        <section className="flex flex-col gap-2">
          <h2 className="text-xl font-bold">Un día con {nombre}</h2>
          <ol className="flex flex-col gap-2">
            {unDia.map(({ hora, actividad }) => (
              <li key={hora} className="flex gap-3">
                <span className="w-12 shrink-0 font-bold text-primary">{hora}</span>
                {actividad}
              </li>
            ))}
          </ol>
        </section>
      )}

      <section className="flex flex-col gap-2">
        <h2 className="text-xl font-bold">Convivencia</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          <dt className="text-muted-foreground">Con niños</dt>
          <dd>{NINOS[mascota.aptaNinos]}</dd>
          {(Object.keys(CON) as Especie[]).map((especie) => (
            <div key={especie} className="contents">
              <dt className="text-muted-foreground">{CON[especie]}</dt>
              <dd>{CONVIVE[mascota.conviveCon[especie]]}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="flex flex-col gap-1">
        <h2 className="text-xl font-bold">Costo mensual estimado</h2>
        <p className="text-2xl font-bold">S/ {mascota.costoMensual}</p>
        <p className="text-muted-foreground">Alimento, vacunas y desparasitación.</p>
      </section>

      <Link href="/chat" className={cn(buttonVariants({ variant: "cta", size: "lg" }), "self-start")}>
        Ver mi compatibilidad
      </Link>
    </main>
  );
}
