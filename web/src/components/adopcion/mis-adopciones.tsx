"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { CalendarClock, Check, HeartHandshake, PartyPopper } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { COMPROMISO, GuiaLlegada } from "@/components/adopcion/guia-llegada";
import { FotoMascota } from "@/components/mascotas/foto-mascota";
import { cargarSolicitudes, guardarSolicitudes } from "@/lib/adopcion/almacen";
import {
  ETAPAS,
  aceptarCompromiso,
  confirmarEntrega,
  elegirHorario,
  etapaDe,
  preseleccionar,
  resolverEntrevista,
  type Solicitud,
} from "@/lib/adopcion/solicitud";
import { buscarMascota } from "@/lib/catalogo/demo";
import { cn } from "@/lib/utils";

const FECHA = new Intl.DateTimeFormat("es-PE", {
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "America/Lima",
});

export function MisAdopciones() {
  const [solicitudes, setSolicitudes] = useState(cargarSolicitudes);

  useEffect(() => {
    guardarSolicitudes(solicitudes);
  }, [solicitudes]);

  function actualizar(id: string, cambio: (s: Solicitud, ahora: Date) => Solicitud) {
    setSolicitudes((lista) => lista.map((s) => (s.id === id ? cambio(s, new Date()) : s)));
  }

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 lg:py-12">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Mis adopciones</h1>
      {solicitudes.length === 0 ? (
        <div className="flex flex-col gap-4 rounded-3xl bg-card p-6 shadow-sm">
          <p className="text-lg">Aún no tienes solicitudes. Encuentra a tu mascota ideal y postula desde su ficha.</p>
          <Link href="/chat" className={cn(buttonVariants({ variant: "cta" }), "self-start")}>
            Encontrar mi mascota ideal
          </Link>
        </div>
      ) : (
        [...solicitudes].reverse().map((s) => <TarjetaSolicitud key={s.id} solicitud={s} actualizar={actualizar} />)
      )}
    </main>
  );
}

function TarjetaSolicitud({
  solicitud: s,
  actualizar,
}: {
  solicitud: Solicitud;
  actualizar: (id: string, cambio: (s: Solicitud, ahora: Date) => Solicitud) => void;
}) {
  const [acepto, setAcepto] = useState(false);
  const mascota = buscarMascota(s.mascotaId);
  if (!mascota) return null;
  const { nombre } = mascota;
  const etapa = etapaDe(s.estado);
  const o = mascota.sexo === "macho" ? "o" : "a";

  return (
    <article className="flex flex-col gap-5 rounded-3xl bg-card p-5 shadow-sm">
      <header className="flex items-center gap-4">
        <FotoMascota mascota={mascota} sizes="80px" className="size-20 shrink-0 rounded-2xl" />
        <div>
          <h2 className="text-xl font-bold">Adopción de {nombre}</h2>
          <p className="text-muted-foreground">
            {mascota.albergue.nombre} · {mascota.albergue.distrito}
          </p>
        </div>
      </header>

      {s.estado !== "no_avanzo" && <Seguimiento etapa={etapa} />}

      {s.estado === "en_revision" && (
        <>
          <p>{mascota.albergue.nombre} está revisando tu solicitud. Te avisaremos por correo cuando haya novedades.</p>
          <Demo>
            <Button variant="outline" onClick={() => actualizar(s.id, preseleccionar)}>
              El albergue te preselecciona
            </Button>
          </Demo>
        </>
      )}

      {s.estado === "entrevista_por_agendar" && (
        <div className="flex flex-col gap-3">
          <p className="font-bold">¡Te preseleccionaron! Elige un horario para la entrevista por videollamada:</p>
          <div className="flex flex-wrap gap-2">
            {s.horarios.map((h) => (
              <Button key={h} variant="outline" className="h-auto min-h-11 rounded-2xl py-2" onClick={() => actualizar(s.id, (x, ahora) => elegirHorario(x, h, ahora))}>
                <CalendarClock data-icon="inline-start" aria-hidden />
                <span className="first-letter:uppercase">{FECHA.format(new Date(h))}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {s.estado === "entrevista_agendada" && s.horario && (
        <>
          <p className="flex items-start gap-2">
            <CalendarClock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
            <span>
              Entrevista agendada para el <strong>{FECHA.format(new Date(s.horario))}</strong>. Te recordaremos 24
              horas y 1 hora antes.
            </span>
          </p>
          <Demo>
            <Button variant="outline" onClick={() => actualizar(s.id, (x, ahora) => resolverEntrevista(x, true, ahora))}>
              La entrevista salió bien
            </Button>
            <Button variant="ghost" onClick={() => actualizar(s.id, (x, ahora) => resolverEntrevista(x, false, ahora))}>
              Esta vez no avanza
            </Button>
          </Demo>
        </>
      )}

      {s.estado === "aprobada" && (
        <div className="flex flex-col gap-4">
          <p className="flex items-center gap-2 text-lg font-bold text-primary">
            <HeartHandshake className="size-6" aria-hidden />
            ¡Aprobada! {nombre} queda reservad{o} para ti.
          </p>
          <div className="rounded-2xl bg-naranja-suave p-4">
            <h3 className="font-bold">Compromiso de adopción responsable</h3>
            <ul className="mt-2 flex flex-col gap-1.5">
              {COMPROMISO.map((punto) => (
                <li key={punto} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  {punto}
                </li>
              ))}
            </ul>
            <label className="mt-3 flex items-center gap-2 font-medium">
              <input type="checkbox" checked={acepto} onChange={(e) => setAcepto(e.target.checked)} className="size-5 accent-primary" />
              Acepto este compromiso
            </label>
          </div>
          <Button variant="cta" size="lg" className="self-start" disabled={!acepto} onClick={() => actualizar(s.id, aceptarCompromiso)}>
            Confirmar adopción
          </Button>
        </div>
      )}

      {s.estado === "compromiso_aceptado" && (
        <>
          <p>{mascota.albergue.nombre} coordinará contigo la fecha y el lugar de entrega. Mientras tanto, prepara todo:</p>
          <GuiaLlegada especie={mascota.especie} nombre={nombre} />
          <Demo>
            <Button variant="outline" onClick={() => actualizar(s.id, confirmarEntrega)}>
              El albergue confirma la entrega
            </Button>
          </Demo>
        </>
      )}

      {s.estado === "entregada" && (
        <div className="flex flex-col gap-3 rounded-2xl bg-secondary p-5">
          <p className="flex items-center gap-2 text-xl font-bold text-primary">
            <PartyPopper className="size-6" aria-hidden />
            ¡{nombre} ya está en casa!
          </p>
          <p>
            Hoy empieza tu seguimiento gratuito de 90 días: te escribiremos los días 1, 7, 30, 60 y 90, y tendrás
            su calendario de salud con vacunas, desparasitación y tratamientos.
          </p>
        </div>
      )}

      {s.estado === "no_avanzo" && (
        <div className="flex flex-col gap-3 rounded-2xl bg-naranja-suave p-5">
          <p className="text-lg font-bold">Esta vez no avanzó</p>
          <p>
            {mascota.albergue.nombre} eligió otra familia para {nombre}, pero tu perfil encaja con otras mascotas
            que también esperan un hogar.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link href="/chat" className={buttonVariants({ variant: "cta" })}>
              Ver mis matches
            </Link>
            <Link href="/mascotas" className={buttonVariants({ variant: "outline" })}>
              Ver todas las mascotas
            </Link>
          </div>
        </div>
      )}
    </article>
  );
}

/** Etapas como el seguimiento de un delivery. */
function Seguimiento({ etapa }: { etapa: number }) {
  return (
    <ol className="grid grid-cols-4 gap-1">
      {ETAPAS.map((nombre, i) => (
        <li key={nombre} className="flex flex-col items-center gap-1.5 text-center">
          <span
            className={cn(
              "flex size-9 items-center justify-center rounded-full border-2 text-sm font-bold",
              i < etapa && "border-primary bg-primary text-primary-foreground",
              i === etapa && "border-primary bg-secondary text-primary",
              i > etapa && "border-border text-muted-foreground",
            )}
          >
            {i < etapa ? <Check className="size-4" aria-hidden /> : i + 1}
          </span>
          <span className={cn("text-xs sm:text-sm", i === etapa ? "font-bold" : "text-muted-foreground")}>{nombre}</span>
        </li>
      ))}
    </ol>
  );
}

/**
 * Mientras no exista el panel del albergue, la exposición simula sus
 * respuestas desde aquí; el recuadro deja claro que es una simulación.
 */
function Demo({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border-2 border-dashed border-cta p-3">
      <p className="text-xs font-bold tracking-wide text-cta-foreground uppercase">Demo · simula al albergue</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
