"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AnilloMatch } from "@/components/mascotas/anillo-match";
import { FotoMascota } from "@/components/mascotas/foto-mascota";
import { cargarSolicitudes, guardarSolicitudes } from "@/lib/adopcion/almacen";
import { DISTRITOS } from "@/lib/adopcion/distritos";
import {
  crearSolicitud,
  validarPostulante,
  type DatosPostulante,
  type ErroresPostulante,
} from "@/lib/adopcion/solicitud";
import { cargarEstado } from "@/lib/chat/almacen";
import { estaCompleto } from "@/lib/chat/campos";
import { PASOS_GRAVE } from "@/lib/chat/mensajes-riesgo";
import { buscarMascota } from "@/lib/catalogo/demo";
import { ESPECIE, edadTexto } from "@/lib/catalogo/formato";
import { calcularMatch } from "@/lib/matching/motor";
import { evaluarRiesgo } from "@/lib/matching/riesgo";
import type { PerfilAdoptante } from "@/lib/matching/tipos";
import { cn } from "@/lib/utils";

const VACIO: DatosPostulante = { nombre: "", dni: "", telefono: "", correo: "", distrito: "" };

const VIVIENDA = { departamento: "Departamento", casa_sin_patio: "Casa sin patio", casa_con_patio: "Casa con patio" };
const ACTIVIDAD = { bajo: "Menos de 30 minutos", medio: "30 a 60 minutos", alto: "Más de una hora" };
const EXPERIENCIA = { ninguna: "Primera vez", alguna: "En casa de tu familia", mucha: "Ya te hiciste cargo de mascotas" };
const NINOS = { no: "No", menores_de_6: "Sí, menores de 6 años", mayores_de_6: "Sí, de 6 años o más" };

/** Lo que el test ya sabe: la solicitud no lo vuelve a pedir. */
function resumen(p: PerfilAdoptante): [string, string][] {
  return [
    ["Vivienda", VIVIENDA[p.vivienda]],
    ["Horas sin compañía al día", `${p.horasSola} h`],
    ["Tiempo para paseos o juego", ACTIVIDAD[p.tiempoActividad]],
    ["Experiencia", EXPERIENCIA[p.experiencia]],
    ["Niños en casa", NINOS[p.ninos]],
    ["Presupuesto mensual", `S/ ${p.presupuestoMensual}`],
  ];
}

export function Postular({ mascotaId }: { mascotaId: string }) {
  const router = useRouter();
  const [{ perfil }] = useState(cargarEstado);
  const [solicitudes] = useState(cargarSolicitudes);
  const [datos, setDatos] = useState<DatosPostulante>(VACIO);
  const [errores, setErrores] = useState<ErroresPostulante>({});
  const mascota = buscarMascota(mascotaId);

  if (!mascota) return null;

  const existente = solicitudes.find((s) => s.mascotaId === mascotaId && s.estado !== "no_avanzo");
  if (existente) {
    return (
      <Aviso titulo={`Ya postulaste para adoptar a ${mascota.nombre}`}>
        <p>Puedes ver en qué va tu solicitud en Mis adopciones.</p>
        <Link href="/mis-adopciones" className={cn(buttonVariants({ variant: "cta" }), "self-start")}>
          Ver mis adopciones
        </Link>
      </Aviso>
    );
  }

  if (!estaCompleto(perfil)) {
    return (
      <Aviso titulo="Primero, conozcámonos">
        <p>
          Para postular necesitamos saber cómo es tu hogar y tu rutina. Haz el test: toma unos minutos y
          la solicitud ya no te volverá a preguntar esos datos.
        </p>
        <Link href="/chat" className={cn(buttonVariants({ variant: "cta" }), "self-start")}>
          Hacer el test
        </Link>
      </Aviso>
    );
  }

  const riesgo = evaluarRiesgo(perfil);
  if (riesgo.nivel === "grave") {
    return (
      <Aviso titulo="Aún no es el momento, y esto es lo que puedes hacer">
        <ul className="list-disc pl-5">
          {riesgo.graves.map((motivo) => (
            <li key={motivo}>{PASOS_GRAVE[motivo]}</li>
          ))}
        </ul>
        <Link href="/mascotas" className={cn(buttonVariants({ variant: "outline" }), "self-start")}>
          Seguir conociendo mascotas
        </Link>
      </Aviso>
    );
  }

  const match = calcularMatch(perfil, mascota, riesgo.penalizacion);

  function cambiar(campo: keyof DatosPostulante, valor: string) {
    setDatos((d) => ({ ...d, [campo]: valor }));
    setErrores((e) => ({ ...e, [campo]: undefined }));
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const encontrados = validarPostulante(datos);
    if (Object.values(encontrados).some(Boolean)) {
      setErrores(encontrados);
      return;
    }
    const nueva = crearSolicitud(mascotaId, datos, new Date());
    guardarSolicitudes([...solicitudes, nueva]);
    router.push("/mis-adopciones");
  }

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-8 lg:grid-cols-[1fr_1.3fr] lg:py-12">
      <aside className="flex flex-col gap-4 lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-3xl bg-card shadow-sm">
          <FotoMascota mascota={mascota} sizes="(min-width: 1024px) 400px, 100vw" className="aspect-[4/3] w-full" />
          <div className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-xl font-bold">{mascota.nombre}</p>
              <p className="text-muted-foreground">
                {ESPECIE[mascota.especie]} · {edadTexto(mascota.edadMeses)} · {mascota.albergue.nombre}
              </p>
            </div>
            <AnilloMatch porcentaje={match.porcentaje} buenMatch={match.buenMatch} />
          </div>
        </div>
        <section className="rounded-3xl bg-secondary p-5">
          <h2 className="font-bold">Lo que ya sabemos de ti</h2>
          <p className="text-sm text-muted-foreground">Viene de tu test; el albergue lo verá junto a tu solicitud.</p>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
            {resumen(perfil).map(([etiqueta, valor]) => (
              <div key={etiqueta} className="contents">
                <dt className="text-muted-foreground">{etiqueta}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        </section>
      </aside>

      <section className="flex flex-col gap-5">
        <div>
          <h1 className="text-3xl font-extrabold">Postula para adoptar a {mascota.nombre}</h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Solo te pedimos lo que el test no sabe. {mascota.albergue.nombre} revisará tu solicitud y, si
            avanza, te propondrá horarios para una entrevista por videollamada.
          </p>
        </div>

        <form onSubmit={enviar} noValidate className="flex flex-col gap-4 rounded-3xl bg-card p-5 shadow-sm">
          <Campo etiqueta="Nombre completo" error={errores.nombre}>
            <Input value={datos.nombre} onChange={(e) => cambiar("nombre", e.target.value)} autoComplete="name" className="h-11 text-base" />
          </Campo>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="DNI" error={errores.dni}>
              <Input value={datos.dni} onChange={(e) => cambiar("dni", e.target.value)} inputMode="numeric" maxLength={8} className="h-11 text-base" />
            </Campo>
            <Campo etiqueta="Celular" error={errores.telefono}>
              <Input value={datos.telefono} onChange={(e) => cambiar("telefono", e.target.value)} inputMode="tel" autoComplete="tel" maxLength={11} className="h-11 text-base" />
            </Campo>
          </div>
          <Campo etiqueta="Correo" error={errores.correo}>
            <Input value={datos.correo} onChange={(e) => cambiar("correo", e.target.value)} type="email" autoComplete="email" className="h-11 text-base" />
          </Campo>
          <Campo etiqueta="Distrito" error={errores.distrito}>
            <select
              value={datos.distrito}
              onChange={(e) => cambiar("distrito", e.target.value)}
              className="h-11 w-full rounded-lg border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="">Elige tu distrito</option>
              {DISTRITOS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </Campo>
          <p className="text-sm text-muted-foreground">
            Usamos estos datos solo para tu solicitud, según la Ley 29733 de Protección de Datos Personales.
          </p>
          <Button type="submit" variant="cta" size="lg" className="self-start">
            Enviar solicitud
          </Button>
        </form>
      </section>
    </main>
  );
}

function Campo({ etiqueta, error, children }: { etiqueta: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 font-medium">
      {etiqueta}
      {children}
      {error && <span className="text-sm font-normal text-destructive">{error}</span>}
    </label>
  );
}

function Aviso({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-14">
      <h1 className="text-3xl font-extrabold">{titulo}</h1>
      <div className="flex flex-col gap-4 text-lg">{children}</div>
    </main>
  );
}
