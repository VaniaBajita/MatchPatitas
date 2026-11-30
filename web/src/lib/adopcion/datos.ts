import type { PerfilAdoptante } from "@/lib/matching/tipos";
import { supabase } from "@/lib/supabase/cliente";
import type { DatosPostulante, EstadoSolicitud, Solicitud } from "./solicitud";

// Lectura y escritura de solicitudes en Supabase. RLS limita cada consulta a
// las solicitudes propias o a las de los albergues que atiende la cuenta.

const COLUMNAS =
  "id, mascota_id, estado, nombre, dni, celular, correo, distrito, porcentaje, perfil, horarios, horario, creada";

interface Fila {
  id: string;
  mascota_id: string;
  estado: EstadoSolicitud;
  nombre: string;
  dni: string;
  celular: string;
  correo: string;
  distrito: string;
  porcentaje: number;
  perfil: PerfilAdoptante;
  horarios: string[];
  horario: string | null;
  creada: string;
}

function aSolicitud(f: Fila): Solicitud {
  return {
    id: f.id,
    mascotaId: f.mascota_id,
    datos: { nombre: f.nombre, dni: f.dni, telefono: f.celular, correo: f.correo, distrito: f.distrito },
    estado: f.estado,
    porcentaje: f.porcentaje,
    perfil: f.perfil,
    horarios: f.horarios,
    horario: f.horario,
    creada: f.creada,
  };
}

/** null si no se pudo leer (sin conexión o error de la base). */
export async function misSolicitudes(usuarioId: string): Promise<Solicitud[] | null> {
  const { data, error } = await supabase()
    .from("solicitudes")
    .select(COLUMNAS)
    .eq("adoptante_id", usuarioId)
    .order("creada", { ascending: false });
  return error ? null : (data as Fila[]).map(aSolicitud);
}

export async function solicitudesDeAlbergues(albergues: string[]): Promise<Solicitud[] | null> {
  const { data, error } = await supabase()
    .from("solicitudes")
    .select(COLUMNAS)
    .in("albergue_id", albergues)
    .order("creada", { ascending: false });
  return error ? null : (data as Fila[]).map(aSolicitud);
}

export type ResultadoPostular = "ok" | "repetida" | "error";

export async function postular(
  mascotaId: string,
  datos: DatosPostulante,
  porcentaje: number,
  perfil: PerfilAdoptante,
): Promise<ResultadoPostular> {
  // Quién postula, el albergue y el estado inicial los pone la base.
  const { error } = await supabase()
    .from("solicitudes")
    .insert({
      mascota_id: mascotaId,
      nombre: datos.nombre.trim(),
      dni: datos.dni.trim(),
      celular: datos.telefono.replace(/\s/g, ""),
      correo: datos.correo.trim(),
      distrito: datos.distrito,
      porcentaje,
      perfil,
    });
  if (!error) return "ok";
  return error.code === "23505" ? "repetida" : "error";
}

export interface Paso {
  estado: EstadoSolicitud;
  horarios?: string[];
  horario?: string;
}

/** false si la base no aceptó el paso o no hubo conexión. */
export async function avanzar(id: string, paso: Paso): Promise<boolean> {
  // Sin el select, una fila que RLS no deja tocar pasaría como éxito sin cambiar nada.
  const { data, error } = await supabase().from("solicitudes").update(paso).eq("id", id).select("id");
  return !error && data.length === 1;
}
