import type { Campo, PerfilParcial } from "./campos";

// El test se guarda en el dispositivo para retomar donde quedó; el comparador
// lee de aquí el perfil y las mascotas elegidas.

export interface Burbuja {
  autor: "asistente" | "persona";
  texto: string;
  /** Dato que pregunta: sus botones se muestran mientras siga pendiente. */
  campo?: Campo | null;
  /** Muestra los botones aunque la pregunta sea abierta (la IA no pudo interpretar). */
  conOpciones?: boolean;
}

export interface EstadoChat {
  empezado: boolean;
  burbujas: Burbuja[];
  perfil: PerfilParcial;
  /** Ids de las mascotas elegidas para comparar. */
  comparar: string[];
}

export const MAX_COMPARAR = 3;
export const INICIAL: EstadoChat = { empezado: false, burbujas: [], perfil: {}, comparar: [] };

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
