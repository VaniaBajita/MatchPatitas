"use client";

import { useEffect } from "react";

/**
 * Lee al montar y luego cada pocos segundos mientras la pestaña está a la
 * vista: así el celular de quien adopta ve lo que el albergue hizo en su panel,
 * y al revés.
 */
export function useRefresco(cargar: () => void, cadaMs = 4000) {
  useEffect(() => {
    cargar();
    const id = setInterval(() => {
      if (document.visibilityState === "visible") cargar();
    }, cadaMs);
    return () => clearInterval(id);
  }, [cargar, cadaMs]);
}
