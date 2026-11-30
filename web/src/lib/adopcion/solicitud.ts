// Solicitud de adopción (Flujo 2). Vive en Supabase; qué paso puede seguir a
// cuál, y quién puede darlo, lo valida la base (privado.validar_paso en
// supabase/migraciones/01_base.sql).

import type { PerfilAdoptante } from "@/lib/matching/tipos";

export type EstadoSolicitud =
  | "en_revision"
  | "entrevista_por_agendar"
  | "entrevista_agendada"
  | "aprobada"
  | "compromiso_aceptado"
  | "entregada"
  | "no_avanzo";

export interface DatosPostulante {
  nombre: string;
  dni: string;
  telefono: string;
  correo: string;
  distrito: string;
}

export interface Solicitud {
  id: string;
  mascotaId: string;
  datos: DatosPostulante;
  estado: EstadoSolicitud;
  /** Compatibilidad y test al momento de postular. */
  porcentaje: number;
  perfil: PerfilAdoptante;
  /** Horarios que propone el albergue para la entrevista (ISO). */
  horarios: string[];
  horario: string | null;
  creada: string;
}

/** Las cuatro etapas que ve la persona, como el seguimiento de un delivery. */
export const ETAPAS = ["En revisión", "Entrevista", "Aprobada", "Entregada"] as const;

export function etapaDe(estado: EstadoSolicitud): number {
  switch (estado) {
    case "en_revision":
      return 0;
    case "entrevista_por_agendar":
    case "entrevista_agendada":
      return 1;
    case "aprobada":
    case "compromiso_aceptado":
      return 2;
    case "entregada":
      return 3;
    case "no_avanzo":
      return 1;
  }
}

/** Tres horarios en los dos días siguientes, a horas de oficina en Lima (UTC−5). */
export function horariosPropuestos(ahora: Date): string[] {
  // «Mañana» se cuenta desde la fecha de Lima: desde las 7 p. m. la fecha UTC ya es la del día siguiente.
  const lima = new Date(ahora.getTime() - 5 * 60 * 60 * 1000);
  const dia = (sumar: number, horaLima: number, minutos = 0) =>
    new Date(
      Date.UTC(lima.getUTCFullYear(), lima.getUTCMonth(), lima.getUTCDate() + sumar, horaLima + 5, minutos),
    ).toISOString();
  return [dia(1, 10), dia(1, 18, 30), dia(2, 16)];
}

export type ErroresPostulante = Partial<Record<keyof DatosPostulante, string>>;

export function validarPostulante(d: DatosPostulante): ErroresPostulante {
  const errores: ErroresPostulante = {};
  if (d.nombre.trim().length < 3) errores.nombre = "Escribe tu nombre completo.";
  if (!/^\d{8}$/.test(d.dni.trim())) errores.dni = "El DNI tiene 8 dígitos.";
  if (!/^9\d{8}$/.test(d.telefono.replace(/\s/g, ""))) errores.telefono = "Un celular tiene 9 dígitos y empieza con 9.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.correo.trim())) errores.correo = "Revisa tu correo.";
  if (!d.distrito.trim()) errores.distrito = "Elige tu distrito.";
  return errores;
}
