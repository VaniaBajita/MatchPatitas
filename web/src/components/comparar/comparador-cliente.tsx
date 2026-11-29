"use client";

import dynamic from "next/dynamic";
import { Silueta } from "@/components/silueta";

// Compara contra el test guardado en el dispositivo, así que solo se dibuja en el navegador.
export const ComparadorCliente = dynamic(() => import("./comparador").then((m) => m.Comparador), {
  ssr: false,
  loading: () => <Silueta />,
});
