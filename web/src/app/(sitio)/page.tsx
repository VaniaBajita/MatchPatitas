import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarCheck,
  ClipboardList,
  FileBarChart,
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

export default function Inicio() {
  return (
    <main>
      {/* Presentación */}
      <section className="bg-gradient-to-b from-secondary/70 to-background">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div className="flex flex-col gap-6">
            <p className="font-bold text-primary">Adopción responsable en Lima</p>
            <h1 className="text-4xl leading-tight font-extrabold text-balance sm:text-5xl">
              Adopta con la cabeza, no solo con el corazón
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              Conversa con nuestra IA, descubre qué mascotas encajan con tu vida y recibe acompañamiento
              durante los primeros 90 días en casa.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/chat" className={buttonVariants({ variant: "cta", size: "lg" })}>
                Encontrar mi mascota ideal
              </Link>
              <Link href="/mascotas" className={buttonVariants({ variant: "outline", size: "lg" })}>
                Ver mascotas
              </Link>
            </div>
            <p className="text-sm text-muted-foreground">Gratis · Unos minutos · Albergues verificados</p>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="relative aspect-[4/5] overflow-hidden rounded-3xl shadow-xl">
              <Image
                src="/mascotas/cachorro-1.jpg"
                alt="Fabio, un cachorro blanco y crema, en brazos"
                fill
                priority
                sizes="(min-width: 1024px) 448px, 100vw"
                className="object-cover"
              />
            </div>
            <Card size="sm" className="absolute -bottom-5 left-4 shadow-lg sm:-left-6">
              <CardContent className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-primary">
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
      <section aria-labelledby="titulo-por-que" className="mx-auto max-w-6xl px-4 py-14">
        <h2 id="titulo-por-que" className="text-center text-2xl font-bold sm:text-3xl">
          El cariño no basta: hace falta preparación
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {CIFRAS.map(({ valor, texto, fuente }) => (
            <div key={valor} className="flex flex-col gap-1 rounded-2xl border p-6 text-center">
              <p className="text-4xl font-extrabold text-primary">{valor}</p>
              <p>{texto}</p>
              <p className="text-xs text-muted-foreground">{fuente}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Cómo funciona */}
      <section id="como-funciona" aria-labelledby="titulo-como" className="scroll-mt-20 bg-secondary/50">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 id="titulo-como" className="text-center text-2xl font-bold sm:text-3xl">
            Cómo funciona
          </h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PASOS.map(({ icono: Icono, titulo, texto }, i) => (
              <li key={titulo} className="flex flex-col gap-3 rounded-2xl bg-background p-6 shadow-sm">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Icono className="size-6" aria-hidden />
                </span>
                <p className="text-sm font-bold text-primary">Paso {i + 1}</p>
                <h3 className="text-lg font-bold">{titulo}</h3>
                <p className="text-muted-foreground">{texto}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 text-center">
            <Link href="/chat" className={buttonVariants({ variant: "cta", size: "lg" })}>
              Empezar el test
            </Link>
          </div>
        </div>
      </section>

      {/* Mascotas destacadas */}
      <section aria-labelledby="titulo-mascotas" className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="titulo-mascotas" className="text-2xl font-bold sm:text-3xl">
            Esperan un hogar
          </h2>
          <Link href="/mascotas" className={buttonVariants({ variant: "outline" })}>
            Ver todas las mascotas
          </Link>
        </div>
        <ul className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {DESTACADAS.map((mascota) => (
            <li key={mascota.id}>
              <Link href={`/mascota/${mascota.id}`} className="group block overflow-hidden rounded-2xl border">
                <FotoMascota
                  mascota={mascota}
                  sizes="(min-width: 1024px) 270px, 50vw"
                  className="aspect-square w-full transition-transform group-hover:scale-105"
                />
                <div className="p-3">
                  <p className="font-bold">{mascota.nombre}</p>
                  <p className="text-sm text-muted-foreground">
                    {ESPECIE[mascota.especie]} · {edadTexto(mascota.edadMeses)}
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Historia de Fabio */}
      <section aria-labelledby="titulo-fabio" className="bg-secondary/50">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 lg:grid-cols-2">
          <div className="grid grid-cols-2 gap-3">
            {["/mascotas/cachorro-2.jpg", "/mascotas/cachorro-3.jpg", "/mascotas/cachorro-4.jpg", "/mascotas/cachorro-5.jpg"].map(
              (foto) => (
                <div key={foto} className="relative aspect-square overflow-hidden rounded-2xl">
                  <Image src={foto} alt="Fabio" fill sizes="(min-width: 1024px) 270px, 50vw" className="object-cover" />
                </div>
              ),
            )}
          </div>
          <div className="flex flex-col gap-4">
            <p className="font-bold text-primary">Una historia real</p>
            <h2 id="titulo-fabio" className="text-2xl font-bold sm:text-3xl">
              Fabio, el primero de muchos
            </h2>
            <p className="text-lg text-muted-foreground">
              Fabio es un cachorro real de 2 meses que creció jugando con sus hermanos y hoy busca su
              primer hogar. Es curioso, cariñoso y le encanta que lo carguen.
            </p>
            <p className="text-lg text-muted-foreground">
              Con MatchPatitas, su futura familia no lo elegirá solo por lo tierno que es: sabrá si su
              rutina, su espacio y su forma de ser encajan con lo que Fabio necesita.
            </p>
            <Link href="/mascota/fabio" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "self-start")}>
              Conoce a Fabio
            </Link>
          </div>
        </div>
      </section>

      {/* Seguimiento */}
      <section id="seguimiento" aria-labelledby="titulo-seguimiento" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-14">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <p className="font-bold text-primary">Seguimiento gratuito de 90 días</p>
            <h2 id="titulo-seguimiento" className="text-2xl font-bold sm:text-3xl">
              No te dejamos solo después de adoptar
            </h2>
            <ul className="flex flex-col gap-4">
              {SEGUIMIENTO.map(({ icono: Icono, texto }) => (
                <li key={texto} className="flex gap-3">
                  <Icono className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                  <span>{texto}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Vista previa del seguimiento: solo ilustra, no es interactiva. */}
          <Card aria-hidden className="mx-auto w-full max-w-md shadow-lg">
            <CardContent className="flex flex-col gap-5">
              <div>
                <div className="flex items-baseline justify-between">
                  <p className="text-lg font-bold">Luna</p>
                  <p className="font-bold text-primary">Día 23 de 90</p>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full w-1/4 rounded-full bg-primary" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-bold">Próximos cuidados</p>
                <p className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2">
                  <Syringe className="size-4 text-primary" /> Desparasitación · en 3 días
                </p>
                <p className="flex items-center gap-2 rounded-lg bg-secondary px-3 py-2">
                  <Stethoscope className="size-4 text-primary" /> Vacuna antirrábica · 15 de diciembre
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-bold">¿Cómo se adaptó Luna esta semana?</p>
                <div className="flex gap-3">
                  {[Smile, Meh, Frown].map((Cara, i) => (
                    <span key={i} className="flex size-12 items-center justify-center rounded-full border">
                      <Cara className="size-6 text-muted-foreground" />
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
      </section>

      {/* Teleconsulta y Plan */}
      <section id="teleconsulta" aria-labelledby="titulo-teleconsulta" className="scroll-mt-20 bg-secondary/50">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 id="titulo-teleconsulta" className="text-center text-2xl font-bold sm:text-3xl">
            Salud y tranquilidad, a precio justo
          </h2>
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <Card>
              <CardContent className="flex flex-col gap-4">
                <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Stethoscope className="size-6" aria-hidden />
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
            <Card className="ring-2 ring-primary">
              <CardContent className="flex flex-col gap-4">
                <span className="flex size-12 items-center justify-center rounded-full bg-cta text-cta-foreground">
                  <HeartHandshake className="size-6" aria-hidden />
                </span>
                <h3 className="text-xl font-bold">Plan MatchPatitas</h3>
                <p className="text-muted-foreground">Para seguir acompañados después de los 90 días.</p>
                <div className="flex flex-wrap gap-6">
                  <p>
                    <span className="text-3xl font-extrabold">S/ 24</span>{" "}
                    <span className="text-muted-foreground">al mes</span>
                  </p>
                  <p>
                    <span className="text-3xl font-extrabold">S/ 49</span>{" "}
                    <span className="text-muted-foreground">por 6 meses</span>
                  </p>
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
        </div>
      </section>

      {/* Albergues */}
      <section aria-labelledby="titulo-albergues" className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid items-center gap-8 rounded-3xl bg-primary p-8 text-primary-foreground lg:grid-cols-[1.2fr_1fr] lg:p-12">
          <div className="flex flex-col gap-4">
            <h2 id="titulo-albergues" className="text-2xl font-bold sm:text-3xl">
              ¿Eres albergue o rescatista?
            </h2>
            <ul className="flex flex-col gap-3">
              {BENEFICIOS_ALBERGUE.map((beneficio) => (
                <li key={beneficio} className="flex gap-2">
                  <FileBarChart className="mt-0.5 size-5 shrink-0" aria-hidden />
                  {beneficio}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-3 lg:items-end">
            <Link href="/albergues" className={buttonVariants({ variant: "cta", size: "lg" })}>
              Quiero asociarme
            </Link>
            <Link
              href="/albergues#registrar"
              className={cn(buttonVariants({ variant: "outline", size: "lg" }), "border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground")}
            >
              Registrar una mascota
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
