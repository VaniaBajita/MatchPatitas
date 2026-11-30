"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { CalendarClock, Mail, MapPin, Phone, TriangleAlert, UserRound } from "lucide-react";
import { Silueta } from "@/components/silueta";
import { Button, buttonVariants } from "@/components/ui/button";
import { Aviso, PideIngresar } from "@/components/adopcion/avisos";
import { AnilloMatch } from "@/components/mascotas/anillo-match";
import { FotoMascota } from "@/components/mascotas/foto-mascota";
import { avanzar, solicitudesDeAlbergues, type Paso } from "@/lib/adopcion/datos";
import { FECHA, FECHA_CORTA } from "@/lib/adopcion/formato";
import { useRefresco } from "@/lib/adopcion/refresco";
import { resumenDelTest } from "@/lib/adopcion/resumen";
import { horariosPropuestos, type EstadoSolicitud, type Solicitud } from "@/lib/adopcion/solicitud";
import { ALERTAS_ALBERGUE } from "@/lib/chat/mensajes-riesgo";
import { MASCOTAS, buscarMascota } from "@/lib/catalogo/demo";
import { UMBRAL_BUEN_MATCH } from "@/lib/matching/parametros";
import { evaluarRiesgo } from "@/lib/matching/riesgo";
import { useMisAlbergues, useSesion } from "@/lib/supabase/sesion";
import { cn } from "@/lib/utils";

const NOMBRE_ALBERGUE = new Map(MASCOTAS.map((m) => [m.albergue.id, m.albergue.nombre]));

const GRUPOS: { titulo: string; estados: EstadoSolicitud[] }[] = [
  { titulo: "Por revisar", estados: ["en_revision"] },
  { titulo: "Entrevistas", estados: ["entrevista_por_agendar", "entrevista_agendada"] },
  { titulo: "Aprobadas", estados: ["aprobada", "compromiso_aceptado"] },
  { titulo: "Cerradas", estados: ["entregada", "no_avanzo"] },
];

export function Panel() {
  const { usuario, cargando } = useSesion();
  const { albergues, cargando: cargandoAlbergues } = useMisAlbergues(usuario);
  /** undefined mientras se leen; null si no se pudieron leer. */
  const [solicitudes, setSolicitudes] = useState<Solicitud[] | null>();
  const [fallo, setFallo] = useState(false);

  const clave = albergues.join(",");
  const cargar = useCallback(() => {
    if (!clave) return;
    solicitudesDeAlbergues(clave.split(",")).then((lista) => setSolicitudes((antes) => lista ?? antes ?? null));
  }, [clave]);
  useRefresco(cargar);

  async function dar(id: string, paso: Paso) {
    const ok = await avanzar(id, paso);
    setFallo(!ok);
    cargar();
  }

  if (cargando || cargandoAlbergues) return <Silueta />;
  if (!usuario) {
    return (
      <PideIngresar
        titulo="Panel del albergue"
        texto="Ingresa con la cuenta de tu albergue para revisar las solicitudes de adopción."
        siguiente="/panel"
      />
    );
  }
  if (albergues.length === 0) {
    return (
      <Aviso titulo="Esta cuenta no atiende a ningún albergue">
        <p>Si tienes un albergue o rescatas mascotas, cuéntanos de tu organización y te damos acceso al panel.</p>
        <Link href="/albergues#asociarse" className={cn(buttonVariants({ variant: "cta" }), "self-start")}>
          Quiero asociarme
        </Link>
      </Aviso>
    );
  }
  if (solicitudes === undefined) return <Silueta />;

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8 lg:py-12">
      <div>
        <h1 className="text-3xl font-extrabold sm:text-4xl">Panel del albergue</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          {albergues.map((id) => NOMBRE_ALBERGUE.get(id) ?? id).join(" · ")}
        </p>
      </div>
      {fallo && (
        <p role="alert" className="rounded-2xl bg-naranja-suave p-4">
          No se pudo guardar el cambio. Revisa tu conexión e inténtalo de nuevo.
        </p>
      )}
      {solicitudes === null ? (
        <p className="rounded-2xl bg-naranja-suave p-4 text-lg">
          No pudimos cargar las solicitudes. Revisa tu conexión; lo volveremos a intentar en unos segundos.
        </p>
      ) : (
        GRUPOS.map(({ titulo, estados }) => {
          const delGrupo = solicitudes.filter((s) => estados.includes(s.estado));
          // Las que esperan revisión, de mayor a menor compatibilidad.
          if (titulo === "Por revisar") delGrupo.sort((a, b) => b.porcentaje - a.porcentaje);
          return (
            <section key={titulo} className="flex flex-col gap-4">
              <h2 className="flex items-center gap-2 text-2xl font-bold">
                {titulo}
                <span className="rounded-full bg-secondary px-3 py-0.5 text-base text-primary">{delGrupo.length}</span>
              </h2>
              {delGrupo.length === 0 ? (
                <p className="text-muted-foreground">Nada por aquí.</p>
              ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                  {delGrupo.map((s) => (
                    <TarjetaPanel key={s.id} solicitud={s} dar={(paso) => dar(s.id, paso)} />
                  ))}
                </div>
              )}
            </section>
          );
        })
      )}
    </main>
  );
}

function TarjetaPanel({ solicitud: s, dar }: { solicitud: Solicitud; dar: (paso: Paso) => Promise<void> }) {
  const [ocupado, setOcupado] = useState(false);
  const [confirmarCierre, setConfirmarCierre] = useState(false);
  const mascota = buscarMascota(s.mascotaId);
  if (!mascota) return null;
  const alertas = evaluarRiesgo(s.perfil).moderados;

  async function pedir(paso: Paso) {
    setOcupado(true);
    setConfirmarCierre(false);
    await dar(paso);
    setOcupado(false);
  }

  // «No avanza» cierra la solicitud: se confirma para que un toque sin querer no la cierre.
  const noAvanza = confirmarCierre ? (
    <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-naranja-suave p-3">
      <span className="font-medium">¿Cerrar esta solicitud?</span>
      <Button variant="outline" disabled={ocupado} onClick={() => pedir({ estado: "no_avanzo" })}>
        Sí, no avanza
      </Button>
      <Button variant="ghost" onClick={() => setConfirmarCierre(false)}>
        Cancelar
      </Button>
    </div>
  ) : (
    <Button variant="ghost" onClick={() => setConfirmarCierre(true)}>
      Esta vez no avanza
    </Button>
  );

  return (
    <article className="flex flex-col gap-4 rounded-3xl bg-card p-5 shadow-sm">
      <header className="flex items-center gap-3">
        <FotoMascota mascota={mascota} sizes="64px" className="size-16 shrink-0 rounded-2xl" />
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-bold">Para adoptar a {mascota.nombre}</h3>
          <p className="text-sm text-muted-foreground">
            {mascota.albergue.nombre} · {FECHA_CORTA.format(new Date(s.creada))}
          </p>
        </div>
        <AnilloMatch porcentaje={s.porcentaje} buenMatch={s.porcentaje >= UMBRAL_BUEN_MATCH} />
      </header>

      <div className="flex flex-col gap-1">
        <p className="flex items-center gap-2 font-bold">
          <UserRound className="size-4 shrink-0 text-primary" aria-hidden />
          {s.datos.nombre} <span className="font-normal text-muted-foreground">· DNI {s.datos.dni}</span>
        </p>
        <p className="flex items-center gap-2">
          <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
          {s.datos.distrito}
        </p>
        <p className="flex items-center gap-2">
          <Phone className="size-4 shrink-0 text-primary" aria-hidden />
          <a href={`tel:+51${s.datos.telefono}`} className="underline-offset-4 hover:underline">
            {s.datos.telefono}
          </a>
        </p>
        <p className="flex min-w-0 items-center gap-2">
          <Mail className="size-4 shrink-0 text-primary" aria-hidden />
          <a href={`mailto:${s.datos.correo}`} className="truncate underline-offset-4 hover:underline">
            {s.datos.correo}
          </a>
        </p>
      </div>

      {alertas.length > 0 && (
        <ul className="flex flex-col gap-1 rounded-2xl bg-naranja-suave p-3">
          {alertas.map((motivo) => (
            <li key={motivo} className="flex gap-2">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-cta-foreground" aria-hidden />
              {ALERTAS_ALBERGUE[motivo]}
            </li>
          ))}
        </ul>
      )}

      <details className="rounded-2xl bg-secondary p-3">
        <summary className="cursor-pointer font-bold">Su test</summary>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          {resumenDelTest(s.perfil).map(([etiqueta, valor]) => (
            <div key={etiqueta} className="contents">
              <dt className="text-muted-foreground">{etiqueta}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
      </details>

      {s.estado === "en_revision" && (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="cta"
            disabled={ocupado}
            onClick={() => pedir({ estado: "entrevista_por_agendar", horarios: horariosPropuestos(new Date()) })}
          >
            Preseleccionar para entrevista
          </Button>
          {noAvanza}
        </div>
      )}

      {s.estado === "entrevista_por_agendar" && (
        <div>
          <p className="font-medium">Esperando que elija uno de estos horarios:</p>
          <ul className="mt-1 text-muted-foreground">
            {s.horarios.map((h) => (
              <li key={h} className="first-letter:uppercase">
                {FECHA.format(new Date(h))}
              </li>
            ))}
          </ul>
        </div>
      )}

      {s.estado === "entrevista_agendada" && (
        <div className="flex flex-col gap-3">
          {s.horario && (
            <p className="flex items-start gap-2">
              <CalendarClock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
              <span>
                Entrevista: <strong className="first-letter:uppercase">{FECHA.format(new Date(s.horario))}</strong>
              </span>
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <Button variant="cta" disabled={ocupado} onClick={() => pedir({ estado: "aprobada" })}>
              La entrevista salió bien
            </Button>
            {noAvanza}
          </div>
        </div>
      )}

      {s.estado === "aprobada" && (
        <p className="font-medium">Aprobada. Esperando que acepte el compromiso de adopción responsable.</p>
      )}

      {s.estado === "compromiso_aceptado" && (
        <div className="flex flex-col gap-3">
          <p className="font-medium">Aceptó el compromiso. Coordina con la familia la fecha y el lugar de entrega.</p>
          <Button variant="cta" className="self-start" disabled={ocupado} onClick={() => pedir({ estado: "entregada" })}>
            Confirmar entrega
          </Button>
        </div>
      )}

      {s.estado === "entregada" && (
        <p className="font-bold text-primary">Entregada. Empieza su seguimiento de 90 días.</p>
      )}

      {s.estado === "no_avanzo" && <p className="text-muted-foreground">No avanzó.</p>}
    </article>
  );
}
