"use client";

import dynamic from "next/dynamic";
import { Silueta } from "@/components/silueta";

// Muestra el % de cada mascota según el test guardado en el dispositivo, así
// que solo se dibuja en el navegador.
export const CatalogoCliente = dynamic(() => import("./catalogo").then((m) => m.Catalogo), {
  ssr: false,
  loading: () => <Silueta />,
});
