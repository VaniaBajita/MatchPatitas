import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { FotoMascota } from "@/components/mascotas/foto-mascota";
import { Silueta } from "@/components/silueta";
import { MASCOTAS, buscarMascota } from "@/lib/catalogo/demo";
import {
  APEGO,
  ENERGIA,
  ESPECIE,
  PACIENCIA,
  SOCIABILIDAD,
  TAMANO,
  edadTexto,
} from "@/lib/catalogo/formato";
import type { MascotaCatalogo } from "@/lib/catalogo/tipos";
import type { Convivencia, Especie } from "@/lib/matching/tipos";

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

// Leer params fuera de Suspense frena la navegación; así se ve la silueta al instante.
export default function PaginaMascota({ params }: PageProps<"/mascota/[id]">) {
  return (
    <Suspense fallback={<Silueta />}>
      <Ficha params={params} />
    </Suspense>
  );
}

async function Ficha({ params }: Pick<PageProps<"/mascota/[id]">, "params">) {
  const mascota = buscarMascota((await params).id);
  if (!mascota) notFound();

  const { nombre, albergue, unDia, debesSaber, personalidad } = mascota;
  const otrasFotos = mascota.fotos.slice(1);

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-6 lg:py-10">
      <nav aria-label="Ruta" className="mb-4 text-sm text-muted-foreground">
        <Link href="/mascotas" className="hover:text-foreground hover:underline">
          Mascotas
        </Link>{" "}
        / <span className="text-foreground">{nombre}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="flex min-w-0 flex-col gap-2 lg:sticky lg:top-24 lg:self-start">
          <div className="relative p-2">
            <div aria-hidden className="absolute inset-2 rotate-2 rounded-3xl bg-cta" />
            <FotoMascota
              mascota={mascota}
              prioridad
              sizes="(min-width: 1152px) 552px, (min-width: 1024px) 48vw, 100vw"
              className="aspect-[4/3] w-full -rotate-1 rounded-3xl shadow-xl"
            />
          </div>
          {otrasFotos.length > 0 && (
            <div className="flex gap-2 overflow-x-auto">
              {otrasFotos.map((foto) => (
                <FotoMascota key={foto} mascota={mascota} foto={foto} sizes="96px" className="size-24 shrink-0 rounded-lg" />
              ))}
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h1 className="text-4xl font-extrabold">{nombre}</h1>
            <p className="text-lg text-muted-foreground">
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

          <p className="text-lg">{mascota.descripcion}</p>

          <div className="flex flex-wrap gap-2">
            <Badge variant="outline">Tamaño adulto: {TAMANO[mascota.tamanoAdulto]}</Badge>
            <Badge variant="outline">Energía: {ENERGIA[mascota.energia]}</Badge>
            <Badge variant="outline">Puede quedarse sin compañía hasta {mascota.horasSolaMax} h</Badge>
          </div>

          {debesSaber && (
            <p className="rounded-lg bg-cta/15 px-4 py-3">
              <strong>Debes saber:</strong> {debesSaber}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Link href={`/postular/${mascota.id}`} className={buttonVariants({ variant: "cta", size: "lg" })}>
              Quiero adoptar a {nombre}
            </Link>
            <Link href="/chat" className={buttonVariants({ variant: "outline", size: "lg" })}>
              Ver mi compatibilidad
            </Link>
          </div>

          <section className="flex flex-col gap-2 rounded-3xl bg-card p-5 shadow-sm">
            <h2 className="text-xl font-bold">Personalidad</h2>
            <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
              <dt className="text-muted-foreground">Con la gente</dt>
              <dd>{SOCIABILIDAD[personalidad.sociabilidad]}</dd>
              <dt className="text-muted-foreground">Compañía</dt>
              <dd>{APEGO[personalidad.apego]}</dd>
              <dt className="text-muted-foreground">Paciencia que necesita</dt>
              <dd>{PACIENCIA[personalidad.paciencia]}</dd>
            </dl>
          </section>

          {unDia && (
            <section className="flex flex-col gap-2 rounded-3xl bg-card p-5 shadow-sm">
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

          <section className="flex flex-col gap-2 rounded-3xl bg-card p-5 shadow-sm">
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

          <section className="flex flex-col gap-1 rounded-3xl bg-secondary p-5">
            <h2 className="text-xl font-bold">Costo mensual estimado</h2>
            <p className="text-3xl font-extrabold">S/ {mascota.costoMensual}</p>
            <p className="text-muted-foreground">Alimento, vacunas y desparasitación.</p>
          </section>
        </div>
      </div>
    </main>
  );
}
