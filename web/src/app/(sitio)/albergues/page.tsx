import type { Metadata } from "next";
import {
  BadgeCheck,
  ClipboardList,
  FileText,
  Gauge,
  HeartHandshake,
  ListOrdered,
  Video,
} from "lucide-react";
import Link from "next/link";
import { FormularioAsociarse } from "@/components/albergues/formulario-asociarse";
import { Huellita } from "@/components/decoracion/huellita";
import { Ola } from "@/components/decoracion/ola";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Para albergues y rescatistas · MatchPatitas",
  description: "Publica tus mascotas en MatchPatitas y llega a adoptantes que de verdad encajan con ellas.",
};

const BENEFICIOS = [
  {
    icono: HeartHandshake,
    titulo: "Adopciones que duran",
    texto: "Cada mascota llega a personas cuyo hogar, rutina y forma de ser encajan con ella.",
  },
  {
    icono: ListOrdered,
    titulo: "Solicitudes ordenadas",
    texto: "Ves primero a quienes tienen más compatibilidad, con las alertas de la IA arriba.",
  },
  {
    icono: BadgeCheck,
    titulo: "Insignia de verificado",
    texto: "Los adoptantes saben que tu albergue fue revisado por nuestro equipo.",
  },
  {
    icono: ClipboardList,
    titulo: "Seguimiento de 90 días",
    texto: "Te avisamos si un adoptante deja de responder o necesita devolver a la mascota.",
  },
];

const VERIFICACION = [
  { icono: FileText, texto: "Nos dejas tus datos en el formulario de abajo; luego te pedimos RUC o constancia, redes sociales y fotos del local." },
  { icono: ClipboardList, texto: "Nuestro equipo revisa los documentos y te pide corregir lo que falte." },
  { icono: Video, texto: "Agendamos una videollamada de verificación." },
  { icono: BadgeCheck, texto: "Recibes tu insignia de verificado y el acceso a tu panel." },
];

const FICHA = [
  "Especie, edad, sexo y tamaño adulto",
  "Nivel de energía y personalidad: cómo es con la gente, cuánta compañía busca y cuánta paciencia necesita",
  "Convivencia con niños, perros, gatos y conejos",
  "Historial, salud y necesidades especiales",
  "Su rutina diaria y el costo mensual estimado",
  "Fotos",
];

export default function PaginaAlbergues() {
  return (
    <main className="overflow-x-clip">
      <section className="relative overflow-clip bg-naranja-suave">
        <Huellita className="absolute top-8 left-[8%] size-14 -rotate-12 text-cta/50" />
        <Huellita className="absolute right-[7%] bottom-6 size-16 rotate-12 text-brand-green/20" />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-4 px-4 pt-14 pb-8 text-center">
          <p className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-1.5 font-bold text-primary">
            <Huellita className="size-4" />
            Para albergues y rescatistas
          </p>
          <h1 className="text-4xl leading-tight font-extrabold text-balance sm:text-5xl">
            Que cada adopción sea la definitiva
          </h1>
          <p className="text-lg text-muted-foreground">
            Publica tus mascotas en MatchPatitas: nuestro motor de compatibilidad las conecta con personas
            preparadas para cuidarlas, y te acompañamos en el seguimiento.
          </p>
          <Link href="#asociarse" className={buttonVariants({ variant: "cta", size: "lg" })}>
            Quiero asociarme
          </Link>
        </div>
      </section>
      <Ola className="-mt-px rotate-180 text-naranja-suave" />

      <section aria-label="Beneficios" className="mx-auto max-w-6xl px-4 py-10">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFICIOS.map(({ icono: Icono, titulo, texto }, i) => (
            <li
              key={titulo}
              className="aparecer flex flex-col gap-3 rounded-3xl bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
            >
              <span
                className={
                  i % 2 === 0
                    ? "flex size-14 rotate-3 items-center justify-center rounded-2xl bg-primary text-primary-foreground"
                    : "flex size-14 -rotate-3 items-center justify-center rounded-2xl bg-cta text-cta-foreground"
                }
              >
                <Icono className="size-7" aria-hidden />
              </span>
              <h2 className="text-lg font-bold">{titulo}</h2>
              <p className="text-muted-foreground">{texto}</p>
            </li>
          ))}
        </ul>
      </section>

      <Ola className="text-secondary" />
      <section aria-labelledby="titulo-verificacion" className="bg-secondary">
        <div className="aparecer mx-auto max-w-4xl px-4 py-12">
          <h2 id="titulo-verificacion" className="text-2xl font-bold sm:text-3xl">
            Cómo te asocias
          </h2>
          <ol className="mt-6 flex flex-col gap-4">
            {VERIFICACION.map(({ icono: Icono, texto }, i) => (
              <li key={texto} className="flex gap-4 rounded-2xl bg-background p-5 shadow-sm">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <p className="flex items-center gap-2">
                  <Icono className="size-5 shrink-0 text-primary" aria-hidden />
                  {texto}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Ola className="-mt-px rotate-180 text-secondary" />

      <section id="asociarse" aria-labelledby="titulo-asociarse" className="mx-auto max-w-4xl scroll-mt-20 px-4 pt-14">
        <h2 id="titulo-asociarse" className="text-2xl font-bold sm:text-3xl">
          Quiero asociarme
        </h2>
        <p className="mt-3 mb-6 text-lg text-muted-foreground">
          Déjanos los datos de tu albergue y te escribimos para empezar la verificación.
        </p>
        <FormularioAsociarse />
      </section>

      <section id="registrar" aria-labelledby="titulo-registrar" className="mx-auto max-w-4xl scroll-mt-20 px-4 py-14">
        <h2 id="titulo-registrar" className="text-2xl font-bold sm:text-3xl">
          Registrar una mascota
        </h2>
        <p className="mt-3 text-lg text-muted-foreground">
          Desde tu panel llenas su ficha con un formulario guiado, que puedes guardar como borrador. Cuando
          la ficha está completa, la mascota entra al matching y avisamos a los adoptantes compatibles.
        </p>
        <div className="aparecer mt-6 grid gap-6 rounded-3xl bg-card p-6 shadow-sm sm:grid-cols-[auto_1fr]">
          <Gauge className="size-10 text-primary" aria-hidden />
          <div>
            <h3 className="font-bold">Lo que incluye la ficha</h3>
            <ul className="mt-2 flex flex-col gap-2">
              {FICHA.map((dato) => (
                <li key={dato} className="flex gap-2">
                  <BadgeCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                  {dato}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}
