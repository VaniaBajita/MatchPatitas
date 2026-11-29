import type { Mascota } from "@/lib/matching/tipos";

export interface Albergue {
  id: string;
  nombre: string;
  distrito: string;
  verificado: boolean;
}

/** La mascota tal como se publica: lo que usa el motor más lo que ve el adoptante. */
export interface MascotaCatalogo extends Mascota {
  descripcion: string;
  /** Vacío: se muestra la silueta de su especie. */
  fotos: string[];
  albergue: Albergue;
  /** «Un día con…»: su rutina, para mostrar expectativas realistas. */
  unDia?: { hora: string; actividad: string }[];
}
