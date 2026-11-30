"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { CalendarClock, Check, HeartHandshake, PartyPopper } from "lucide-react";
import { Silueta } from "@/components/silueta";
import { Button, buttonVariants } from "@/components/ui/button";
import { PideIngresar } from "@/components/adopcion/avisos";
import { COMPROMISO, GuiaLlegada } from "@/components/adopcion/guia-llegada";
import { FotoMascota } from "@/components/mascotas/foto-mascota";
import { avanzar, misSolicitudes, type Paso } from "@/lib/adopcion/datos";
import { FECHA } from "@/lib/adopcion/formato";
import { useRefresco } from "@/lib/adopcion/refresco";
import { ETAPAS, etapaDe, type Solicitud } from "@/lib/adopcion/solicitud";
import { buscarMascota } from "@/lib/catalogo/demo";
import { useSesion } from "@/lib/supabase/sesion";
import { cn } from "@/lib/utils";

export function MisAdopciones() {
  const { usuario, cargando } = useSesion();
  /** undefined mientras se leen; null si no se pudieron leer. */
  const [solicitudes, setSolicitudes] = useState<Solicitud[] | null>();
  const [fallo, setFallo] = useState(false);

  const usuarioId = usuario?.id;
  const cargar = useCallback(() => {
    if (!usuarioId) return;
    misSolicitudes(usuarioId).then((lista) => setSolicitudes((antes) => lista ?? antes ?? null));
  }, [usuarioId]);
  useRefresco(cargar);

  async function dar(id: string, paso: Paso) {
    const ok = await avanzar(id, paso);
    setFallo(!ok);
    cargar();
  }

  if (cargando) return <Silueta />;
  if (!usuario) {
    return (
      <PideIngresar
        titulo="Mis adopciones"
        texto="Ingresa para ver tus solicitudes y en qué etapa va cada una."
        siguiente="/mis-adopciones"
      />
    );
  }
  if (solicitudes === undefined) return <Silueta />;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 lg:py-12">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Mis adopciones</h1>
      {fallo && (
        <p role="alert" className="rounded-2xl bg-naranja-suave p-4">
          No se pudo guardar el cambio. Revisa tu conexión e inténtalo de nuevo.
        </p>
      )}
      {solicitudes === null ? (
        <p className="rounded-2xl bg-naranja-suave p-4 text-lg">
          No pudimos cargar tus solicitudes. Revisa tu conexión; lo volveremos a intentar en unos segundos.
        </p>
      ) : solicitudes.length === 0 ? (
        <div className="flex flex-col gap-4 rounded-3xl bg-card p-6 shadow-sm">
          <p className="text-lg">Aún no tienes solicitudes. Encuentra a tu mascota ideal y postula desde su ficha.</p>
          <Link href="/chat" className={cn(buttonVariants({ variant: "cta" }), "self-start")}>
            Encontrar mi mascota ideal
          </Link>
        </div>
      ) : (
        solicitudes.map((s) => <TarjetaSolicitud key={s.id} solicitud={s} dar={(paso) => dar(s.id, paso)} />)
      )}
    </main>
  );
}

function TarjetaSolicitud({ solicitud: s, dar }: { solicitud: Solicitud; dar: (paso: Paso) => Promise<void> }) {
  const [acepto, setAcepto] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const mascota = buscarMascota(s.mascotaId);
  if (!mascota) return null;
  const { nombre } = mascota;
  const etapa = etapaDe(s.estado);
  const o = mascota.sexo === "macho" ? "o" : "a";

  async function pedir(paso: Paso) {
    setOcupado(true);
    await dar(paso);
    setOcupado(false);
  }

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
        <p>{mascota.albergue.nombre} está revisando tu solicitud. Aquí verás la respuesta apenas llegue.</p>
      )}

      {s.estado === "entrevista_por_agendar" && (
        <div className="flex flex-col gap-3">
          <p className="font-bold">¡Te preseleccionaron! Elige un horario para la entrevista por videollamada:</p>
          <div className="flex flex-wrap gap-2">
            {s.horarios.map((h) => (
              <Button
                key={h}
                variant="outline"
                disabled={ocupado}
                className="h-auto min-h-11 rounded-2xl py-2"
                onClick={() => pedir({ estado: "entrevista_agendada", horario: h })}
              >
                <CalendarClock data-icon="inline-start" aria-hidden />
                <span className="first-letter:uppercase">{FECHA.format(new Date(h))}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {s.estado === "entrevista_agendada" && s.horario && (
        <p className="flex items-start gap-2">
          <CalendarClock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <span>
            Entrevista agendada para el <strong>{FECHA.format(new Date(s.horario))}</strong>. Te recordaremos 24
            horas y 1 hora antes.
          </span>
        </p>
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
          <Button
            variant="cta"
            size="lg"
            className="self-start"
            disabled={!acepto || ocupado}
            onClick={() => pedir({ estado: "compromiso_aceptado" })}
          >
            Confirmar adopción
          </Button>
        </div>
      )}

      {s.estado === "compromiso_aceptado" && (
        <>
          <p>{mascota.albergue.nombre} coordinará contigo la fecha y el lugar de entrega. Mientras tanto, prepara todo:</p>
          <GuiaLlegada especie={mascota.especie} nombre={nombre} />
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
