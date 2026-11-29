import type { Campo, PerfilParcial } from "./campos";
import type { Delicado } from "./delicados";
import type { TipoPregunta, Valoracion } from "./esquema";

// El test se guarda en el dispositivo para retomar donde quedó; el comparador
// y el catálogo leen de aquí el perfil y las mascotas elegidas.

export interface Burbuja {
  autor: "asistente" | "persona";
  texto: string;
  /** Dato que pregunta: sus botones se muestran mientras siga pendiente. */
  campo?: Campo | null;
  /** Muestra los botones aunque la pregunta sea abierta (la IA no pudo interpretar). */
  conOpciones?: boolean;
  /** Qué clase de pregunta hizo la IA; las propias tienen tope. */
  tipo?: TipoPregunta;
  /** Pide confirmar un dato delicado que interpretó la IA. */
  confirmar?: Delicado;
}

export interface EstadoChat {
  empezado: boolean;
  burbujas: Burbuja[];
  perfil: PerfilParcial;
  /** Ids de las mascotas elegidas para comparar. */
  comparar: string[];
  /** Datos delicados que interpretó la IA y esperan confirmación, en orden. */
  porConfirmar: Delicado[];
  /** undefined: aún no se pidió; null: no hubo IA para hacerla. */
  valoracion?: Valoracion | null;
}

export const MAX_COMPARAR = 3;
export const INICIAL: EstadoChat = {
  empezado: false,
  burbujas: [],
  perfil: {},
  comparar: [],
  porConfirmar: [],
};

const CLAVE = "matchpatitas:test:v1";

export function cargarEstado(): EstadoChat {
  try {
    const guardado = localStorage.getItem(CLAVE);
    return guardado ? { ...INICIAL, ...(JSON.parse(guardado) as Partial<EstadoChat>) } : INICIAL;
  } catch {
    return INICIAL;
  }
}

export function guardarEstado(estado: EstadoChat) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
  } catch {
    // Sin almacenamiento el test sigue; solo no se podrá retomar.
  }
}

export function contarPropias(burbujas: Burbuja[]): number {
  return burbujas.filter((b) => b.tipo === "propia").length;
}
