import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarCheck,
  ClipboardList,
  Frown,
  HeartHandshake,
  LifeBuoy,
  Meh,
  MessageCircle,
  Smile,
  Sparkles,
  Stethoscope,
  Syringe,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Huellita } from "@/components/decoracion/huellita";
import { Ola } from "@/components/decoracion/ola";
import { FotoMascota } from "@/components/mascotas/foto-mascota";
import { buscarMascota } from "@/lib/catalogo/demo";
import { ESPECIE, edadTexto } from "@/lib/catalogo/formato";
import type { MascotaCatalogo } from "@/lib/catalogo/tipos";
import { cn } from "@/lib/utils";

const DESTACADAS = ["fabio", "luna", "michi", "copito"]
  .map(buscarMascota)
  .filter((m): m is MascotaCatalogo => m !== undefined);

// Cifras citadas en la monografía.
const CIFRAS = [
  { valor: "6 millones", texto: "de animales sin hogar en el Perú", fuente: "Medrano, 2023" },
  { valor: "64 %", texto: "de los hogares peruanos tiene al menos una mascota", fuente: "INEI vía Andina, 2026" },
  { valor: "7 de 10", texto: "adopciones fallan por falta de preparación", fuente: "El Mercurio, 2026" },
];

const PASOS = [
  {
    icono: MessageCircle,
    titulo: "Conversa con nuestra IA",
    texto: "Unos minutos sobre tu hogar, tu rutina, tu forma de ser y tu presupuesto. Respondes con botones o con tus palabras.",
  },
  {
    icono: Sparkles,
    titulo: "Descubre tu match",
    texto: "Te mostramos tus mascotas más compatibles con su porcentaje, las razones y lo que debes saber.",
  },
  {
    icono: CalendarCheck,
    titulo: "Postula y conoce al albergue",
    texto: "El albergue revisa tu solicitud y te entrevista por videollamada antes de la entrega.",
  },
  {
    icono: HeartHandshake,
    titulo: "Te acompañamos 90 días",
    texto: "Check-ins, calendario de salud y teleconsulta para que la adaptación salga bien.",
  },
];

const SEGUIMIENTO = [
  { icono: ClipboardList, texto: "Check-ins los días 1, 7, 30, 60 y 90: preguntas rápidas que respondes en segundos." },
  { icono: Syringe, texto: "Calendario de salud con vacunas, desparasitación y tratamientos, con recordatorios." },
  { icono: BadgeCheck, texto: "Guía de cuidados según la especie, disponible incluso sin internet." },
  { icono: LifeBuoy, texto: "Botón «Necesito ayuda» que te conecta con un veterinario." },
];

const BENEFICIOS_ALBERGUE = [
  "Tus mascotas llegan a adoptantes que de verdad encajan con ellas.",
  "Solicitudes ordenadas por compatibilidad, con las alertas de la IA arriba.",
  "Insignia de albergue verificado, que da confianza a los adoptantes.",
  "Reportes mensuales de adopciones y seguimientos, en PDF o Excel.",
];

/** Tarjetas que se levantan al pasar el mouse. */
const LEVANTA = "transition duration-300 hover:-translate-y-1.5 hover:shadow-xl";

export default function Inicio() {
  return (
    <main className="overflow-x-clip">
      {/* Presentación */}
      <section className="relative isolate overflow-hidden">
        <div aria-hidden className="absolute -top-32 -right-24 -z-10 size-[28rem] rounded-full bg-cta/25 blur-3xl" />
        <div aria-hidden className="absolute -bottom-40 -left-32 -z-10 size-[26rem] rounded-full bg-brand-green/15 blur-3xl" />
        <Huellita className="absolute top-8 left-[6%] hidden size-10 -rotate-12 text-cta/60 xl:block" />
        <Huellita className="absolute top-1/2 left-[46%] hidden size-8 rotate-12 text-brand-green/30 lg:block" />
        <Huellita className="absolute right-[4%] bottom-10 size-12 rotate-[25deg] text-brand-green/25" />

        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div className="flex flex-col gap-6">
            <p className="inline-flex items-center gap-2 self-start rounded-full bg-secondary px-4 py-1.5 font-bold text-primary">
              <Huellita className="size-4" />
              Adopción responsable en Lima
            </p>
            <h1 className="text-4xl leading-tight font-extrabold text-balance sm:text-6xl sm:leading-[1.05]">
              Adopta con la <span className="text-primary">cabeza</span>, no solo con el{" "}
              <span className="relative inline-block">
                <span className="relative z-10">corazón</span>
                <span aria-hidden className="absolute inset-x-0 bottom-1 h-3 -rotate-1 rounded-full bg-cta/70 sm:h-4" />
              </span>
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              Conversa con nuestra IA, descubre qué mascotas encajan con tu vida y recibe acompañamiento
              durante los primeros 90 días en casa.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/chat" className={cn(buttonVariants({ variant: "cta", size: "lg" }), "shadow-lg shadow-cta/30")}>
                Encontrar mi mascota ideal
              </Link>
              <Link href="/mascotas" className={buttonVariants({ variant: "outline", size: "lg" })}>
                Ver mascotas
              </Link>
            </div>
            <p className="text-sm text-muted-foreground">Gratis · Unos minutos · Albergues verificados</p>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div aria-hidden className="absolute inset-0 rotate-6 rounded-[2.5rem] bg-cta" />
            <div aria-hidden className="absolute -top-5 -right-5 size-20 rounded-full bg-brand-green" />
            <div className="relative aspect-[4/5] -rotate-2 overflow-hidden rounded-[2.5rem] shadow-2xl">
              <Image
                src="/mascotas/cachorro-1.jpg"
                alt="Fabio, un cachorro blanco y crema, en brazos"
                fill
                priority
                sizes="(min-width: 1024px) 448px, 100vw"
                className="object-cover"
              />
            </div>
            <Card size="sm" className="absolute -bottom-6 left-2 shadow-xl motion-safe:animate-flotar sm:-left-8">
              <CardContent className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-cta text-cta-foreground">
                  <HeartHandshake className="size-5" aria-hidden />
                </span>
                <div>
                  <p className="font-bold">Fabio busca hogar</p>
                  <p className="text-muted-foreground">Perro · 2 meses · Barranco</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Por qué */}
      <Ola className="text-naranja-suave" />
      {/* overflow-clip y no overflow-hidden: hidden vuelve a la sección un
          contenedor de scroll y la aparición mediría contra ella, no contra la página. */}
      <section aria-labelledby="titulo-por-que" className="relative overflow-clip bg-naranja-suave">
        <Huellita className="absolute top-6 right-[8%] size-14 rotate-12 text-cta/40" />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 id="titulo-por-que" className="aparecer text-center text-3xl font-extrabold sm:text-4xl">
            El cariño no basta: hace falta preparación
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {CIFRAS.map(({ valor, texto, fuente }) => (
              <div key={valor} className={cn("aparecer flex flex-col gap-1 rounded-3xl bg-card p-6 text-center shadow-sm", LEVANTA)}>
                <p className="text-5xl font-extrabold text-primary">{valor}</p>
                <p className="text-lg">{texto}</p>
                <p className="text-xs text-muted-foreground">{fuente}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Cómo funciona */}
      <div className="bg-naranja-suave">
        <Ola className="text-secondary" />
      </div>
      <section id="como-funciona" aria-labelledby="titulo-como" className="relative scroll-mt-20 overflow-clip bg-secondary">
        <Huellita className="absolute bottom-8 left-[5%] size-16 -rotate-12 text-brand-green/20" />
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 id="titulo-como" className="aparecer text-center text-3xl font-extrabold sm:text-4xl">
            Cómo funciona
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PASOS.map(({ icono: Icono, titulo, texto }, i) => (
              <li key={titulo} className={cn("aparecer flex flex-col gap-3 rounded-3xl bg-card p-6 shadow-sm", LEVANTA)}>
                <span
                  className={cn(
                    "flex size-14 items-center justify-center rounded-2xl",
                    i % 2 === 0 ? "rotate-3 bg-primary text-primary-foreground" : "-rotate-3 bg-cta text-cta-foreground",
                  )}
                >
                  <Icono className="size-7" aria-hidden />
                </span>
                <p className="text-sm font-bold text-primary">Paso {i + 1}</p>
                <h3 className="text-lg font-bold">{titulo}</h3>
                <p className="text-muted-foreground">{texto}</p>
              </li>
            ))}
          </ol>
          <div className="aparecer mt-10 text-center">
            <Link href="/chat" className={cn(buttonVariants({ variant: "cta", size: "lg" }), "shadow-lg shadow-cta/30")}>
              Empezar el test
            </Link>
          </div>
        </div>
      </section>

      {/* Mascotas destacadas */}
      <div className="bg-secondary">
        <Ola className="text-background" />
      </div>
      <section aria-labelledby="titulo-mascotas" className="mx-auto max-w-6xl px-4 py-12">
        <div className="aparecer flex flex-wrap items-end justify-between gap-4">
          <h2 id="titulo-mascotas" className="text-3xl font-extrabold sm:text-4xl">
            Esperan un hogar
          </h2>
          <Link href="/mascotas" className={buttonVariants({ variant: "outline" })}>
            Ver todas las mascotas
          </Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {DESTACADAS.map((mascota) => (
            <li key={mascota.id} className="aparecer">
              <Link
                href={`/mascota/${mascota.id}`}
                className={cn("group block overflow-hidden rounded-3xl bg-card shadow-sm", LEVANTA)}
              >
                <div className="relative">
                  <FotoMascota
                    mascota={mascota}
                    sizes="(min-width: 1024px) 270px, 50vw"
                    className="aspect-square w-full"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-card/90 px-3 py-1 text-sm font-bold">
                    {ESPECIE[mascota.especie]}
                  </span>
                </div>
                <div className="p-4">
                  <p className="text-lg font-bold">{mascota.nombre}</p>
                  <p className="text-sm text-muted-foreground">
                    {edadTexto(mascota.edadMeses)} · {mascota.albergue.distrito}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Historia de Fabio */}
      <Ola className="text-naranja-suave" />
      <section aria-labelledby="titulo-fabio" className="relative overflow-clip bg-naranja-suave">
        <Huellita className="absolute top-10 right-[6%] size-12 rotate-[20deg] text-cta/50" />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-4 p-2">
            {[
              { foto: "/mascotas/cachorro-2.jpg", giro: "-rotate-3" },
              { foto: "/mascotas/cachorro-3.jpg", giro: "rotate-2" },
              { foto: "/mascotas/cachorro-4.jpg", giro: "rotate-2" },
              { foto: "/mascotas/cachorro-5.jpg", giro: "-rotate-2" },
            ].map(({ foto, giro }) => (
              <div key={foto} className={cn("aparecer rounded-2xl bg-card p-2 pb-6 shadow-lg", giro)}>
                <div className="relative aspect-square overflow-hidden rounded-xl">
                  <Image src={foto} alt="Fabio" fill sizes="(min-width: 1024px) 260px, 45vw" className="object-cover" />
                </div>
              </div>
            ))}
          </div>
          <div className="aparecer flex flex-col gap-4">
            <p className="inline-flex items-center gap-2 self-start rounded-full bg-card px-4 py-1.5 font-bold text-primary">
              <Huellita className="size-4" />
              Una historia real
            </p>
            <h2 id="titulo-fabio" className="text-3xl font-extrabold sm:text-4xl">
              Fabio, el primero de muchos
            </h2>
            <p className="text-lg">
              Fabio es un cachorro real de 2 meses que creció jugando con sus hermanos y hoy busca su
              primer hogar. Es curioso, cariñoso y le encanta que lo carguen.
            </p>
            <p className="text-lg">
              Con MatchPatitas, su futura familia no lo elegirá solo por lo tierno que es: sabrá si su
              rutina, su espacio y su forma de ser encajan con lo que Fabio necesita.
            </p>
            <Link href="/mascota/fabio" className={cn(buttonVariants({ size: "lg" }), "self-start")}>
              Conoce a Fabio
            </Link>
          </div>
        </div>
      </section>

      {/* Seguimiento */}
      <div className="bg-naranja-suave">
        <Ola className="text-primary" />
      </div>
      <section
        id="seguimiento"
        aria-labelledby="titulo-seguimiento"
        className="relative scroll-mt-20 overflow-clip bg-primary text-primary-foreground"
      >
        <Huellita className="absolute top-8 left-[4%] size-16 -rotate-12 text-primary-foreground/10" />
        <Huellita className="absolute right-[45%] bottom-6 size-10 rotate-12 text-primary-foreground/10" />
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 lg:grid-cols-2">
          <div className="aparecer flex flex-col gap-5">
            <p className="inline-flex items-center gap-2 self-start rounded-full bg-cta px-4 py-1.5 font-bold text-cta-foreground">
              <Huellita className="size-4" />
              Seguimiento gratuito de 90 días
            </p>
            <h2 id="titulo-seguimiento" className="text-3xl font-extrabold sm:text-4xl">
              No te dejamos solo después de adoptar
            </h2>
            <ul className="flex flex-col gap-4">
              {SEGUIMIENTO.map(({ icono: Icono, texto }) => (
                <li key={texto} className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-foreground/15">
                    <Icono className="size-5" aria-hidden />
                  </span>
                  <span className="pt-1.5">{texto}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Vista previa del seguimiento: solo ilustra, no es interactiva. */}
          <Card aria-hidden className="aparecer mx-auto w-full max-w-md rotate-1 text-card-foreground shadow-2xl">
            <CardContent className="flex flex-col gap-5">
              <div>
                <div className="flex items-baseline justify-between">
                  <p className="text-lg font-bold">Luna</p>
                  <p className="font-bold text-primary">Día 23 de 90</p>
                </div>
                <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-1/4 rounded-full bg-primary" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-bold">Próximos cuidados</p>
                <p className="flex items-center gap-2 rounded-xl bg-naranja-suave px-3 py-2">
                  <Syringe className="size-4 text-primary" /> Desparasitación · en 3 días
                </p>
                <p className="flex items-center gap-2 rounded-xl bg-secondary px-3 py-2">
                  <Stethoscope className="size-4 text-primary" /> Vacuna antirrábica · 15 de diciembre
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-bold">¿Cómo se adaptó Luna esta semana?</p>
                <div className="flex gap-3">
                  {[Smile, Meh, Frown].map((Cara, i) => (
                    <span key={i} className={cn("flex size-12 items-center justify-center rounded-full border-2", i === 0 && "border-primary bg-secondary")}>
                      <Cara className={cn("size-6", i === 0 ? "text-primary" : "text-muted-foreground")} />
                    </span>
                  ))}
                </div>
              </div>
              <span className={cn(buttonVariants({ variant: "outline" }), "pointer-events-none")}>
                <LifeBuoy data-icon="inline-start" /> Necesito ayuda
              </span>
            </CardContent>
          </Card>
        </div>
        <Ola className="text-background" />
      </section>

      {/* Teleconsulta y Plan */}
      <section id="teleconsulta" aria-labelledby="titulo-teleconsulta" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12">
        <h2 id="titulo-teleconsulta" className="aparecer text-center text-3xl font-extrabold sm:text-4xl">
          Salud y tranquilidad, a precio justo
        </h2>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <Card className={cn("aparecer", LEVANTA)}>
            <CardContent className="flex flex-col gap-4">
              <span className="flex size-14 rotate-3 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <Stethoscope className="size-7" aria-hidden />
              </span>
              <h3 className="text-xl font-bold">Teleconsulta veterinaria 24/7</h3>
              <p className="text-muted-foreground">
                Videollamada de 30 a 40 minutos con veterinarios aliados, adoptes o no con nosotros. El
                resumen queda en el historial de tu mascota.
              </p>
              <dl className="grid grid-cols-[1fr_auto_auto] gap-x-4 gap-y-2">
                <dt />
                <dd className="text-sm font-bold text-muted-foreground">Regular</dd>
                <dd className="text-sm font-bold text-muted-foreground">Con Plan</dd>
                <dt>Horario regular</dt>
                <dd className="font-bold">S/ 35</dd>
                <dd className="font-bold text-primary">S/ 25</dd>
                <dt>Noche, domingo o feriado</dt>
                <dd className="font-bold">S/ 55</dd>
                <dd className="font-bold text-primary">S/ 40</dd>
              </dl>
            </CardContent>
          </Card>
          <Card className={cn("aparecer bg-naranja-suave ring-2 ring-cta", LEVANTA)}>
            <CardContent className="flex flex-col gap-4">
              <span className="flex size-14 -rotate-3 items-center justify-center rounded-2xl bg-cta text-cta-foreground">
                <HeartHandshake className="size-7" aria-hidden />
              </span>
              <h3 className="text-xl font-bold">Plan MatchPatitas</h3>
              <p className="text-muted-foreground">Para seguir acompañados después de los 90 días.</p>
              <div className="flex flex-wrap items-end gap-6">
                <p>
                  <span className="text-4xl font-extrabold">S/ 24</span>{" "}
                  <span className="text-muted-foreground">al mes</span>
                </p>
                <div>
                  <span className="mb-1 inline-block rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
                    Ahorras S/ 95
                  </span>
                  <p>
                    <span className="text-4xl font-extrabold">S/ 49</span>{" "}
                    <span className="text-muted-foreground">por 6 meses</span>
                  </p>
                </div>
              </div>
              <ul className="flex flex-col gap-2">
                {[
                  "Seguimiento con IA más allá de los 90 días",
                  "Seguro básico para gastos imprevistos",
                  "Kit de bienvenida: collar, cama y descuento en vacunas",
                  "Precio de suscriptor en teleconsultas",
                ].map((beneficio) => (
                  <li key={beneficio} className="flex gap-2">
                    <BadgeCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                    {beneficio}
                  </li>
                ))}
              </ul>
              <p className="text-sm text-muted-foreground">
                Pagas con tarjeta o Yape, y cancelas cuando quieras desde tu perfil.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Albergues */}
      <section aria-labelledby="titulo-albergues" className="mx-auto max-w-6xl px-4 pb-16">
        <div className="aparecer relative grid items-center gap-8 overflow-hidden rounded-[2.5rem] bg-cta p-8 text-cta-foreground lg:grid-cols-[1.2fr_1fr] lg:p-12">
          <Huellita className="absolute -right-4 -bottom-6 size-40 -rotate-12 text-cta-foreground/10" />
          <Huellita className="absolute top-6 right-[38%] size-10 rotate-12 text-cta-foreground/10" />
          <div className="relative flex flex-col gap-4">
            <h2 id="titulo-albergues" className="text-3xl font-extrabold sm:text-4xl">
              ¿Eres albergue o rescatista?
            </h2>
            <ul className="flex flex-col gap-3">
              {BENEFICIOS_ALBERGUE.map((beneficio) => (
                <li key={beneficio} className="flex gap-2">
                  <BadgeCheck className="mt-0.5 size-5 shrink-0" aria-hidden />
                  {beneficio}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative flex flex-col gap-3 lg:items-end">
            <Link href="/albergues" className={cn(buttonVariants({ size: "lg" }), "shadow-lg")}>
              Quiero asociarme
            </Link>
            <Link
              href="/albergues#registrar"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "border-cta-foreground/40 bg-transparent text-cta-foreground hover:bg-cta-foreground/10 hover:text-cta-foreground",
              )}
            >
              Registrar una mascota
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
