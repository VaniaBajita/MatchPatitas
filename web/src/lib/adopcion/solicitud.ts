// Solicitud de adopción (Flujo 2). Hasta conectar la base de datos vive en el
// dispositivo y las respuestas del albergue se simulan desde la demo; estas
// funciones puras definen qué paso puede seguir a cuál.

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
  /** Horarios que propone el albergue para la entrevista (ISO). */
  horarios: string[];
  horario?: string;
  historial: { estado: EstadoSolicitud; fecha: string }[];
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

export function crearSolicitud(mascotaId: string, datos: DatosPostulante, ahora: Date): Solicitud {
  const fecha = ahora.toISOString();
  return {
    id: `${mascotaId}-${ahora.getTime()}`,
    mascotaId,
    datos,
    estado: "en_revision",
    horarios: [],
    historial: [{ estado: "en_revision", fecha }],
  };
}

function pasarA(s: Solicitud, estado: EstadoSolicitud, ahora: Date, cambios: Partial<Solicitud> = {}): Solicitud {
  return { ...s, ...cambios, estado, historial: [...s.historial, { estado, fecha: ahora.toISOString() }] };
}

/** Tres horarios en los dos días siguientes, a horas de oficina en Lima (UTC−5). */
export function horariosPropuestos(ahora: Date): string[] {
  const dia = (sumar: number, horaLima: number, minutos = 0) => {
    const d = new Date(ahora);
    d.setUTCDate(d.getUTCDate() + sumar);
    d.setUTCHours(horaLima + 5, minutos, 0, 0);
    return d.toISOString();
  };
  return [dia(1, 10), dia(1, 18, 30), dia(2, 16)];
}

// Cada acción solo vale desde su estado; si no, la solicitud queda igual.

export function preseleccionar(s: Solicitud, ahora: Date): Solicitud {
  return s.estado === "en_revision"
    ? pasarA(s, "entrevista_por_agendar", ahora, { horarios: horariosPropuestos(ahora) })
    : s;
}

export function elegirHorario(s: Solicitud, horario: string, ahora: Date): Solicitud {
  return s.estado === "entrevista_por_agendar" && s.horarios.includes(horario)
    ? pasarA(s, "entrevista_agendada", ahora, { horario })
    : s;
}

export function resolverEntrevista(s: Solicitud, aprobada: boolean, ahora: Date): Solicitud {
  return s.estado === "entrevista_agendada" ? pasarA(s, aprobada ? "aprobada" : "no_avanzo", ahora) : s;
}

export function aceptarCompromiso(s: Solicitud, ahora: Date): Solicitud {
  return s.estado === "aprobada" ? pasarA(s, "compromiso_aceptado", ahora) : s;
}

export function confirmarEntrega(s: Solicitud, ahora: Date): Solicitud {
  return s.estado === "compromiso_aceptado" ? pasarA(s, "entregada", ahora) : s;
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
