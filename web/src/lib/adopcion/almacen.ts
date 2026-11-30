import type { Solicitud } from "./solicitud";

// Solicitudes guardadas en el dispositivo hasta conectar la base de datos.
const CLAVE = "matchpatitas:solicitudes:v1";

export function cargarSolicitudes(): Solicitud[] {
  try {
    const guardado = localStorage.getItem(CLAVE);
    return guardado ? (JSON.parse(guardado) as Solicitud[]) : [];
  } catch {
    return [];
  }
}

export function guardarSolicitudes(solicitudes: Solicitud[]) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(solicitudes));
  } catch {
    // Sin almacenamiento la solicitud no se conserva al recargar.
  }
}
