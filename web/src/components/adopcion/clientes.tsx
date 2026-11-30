"use client";

import dynamic from "next/dynamic";
import { Silueta } from "@/components/silueta";

// Leen el test y las solicitudes guardadas en el dispositivo, así que solo se
// dibujan en el navegador.

export const PostularCliente = dynamic(() => import("./postular").then((m) => m.Postular), {
  ssr: false,
  loading: () => <Silueta />,
});

export const MisAdopcionesCliente = dynamic(() => import("./mis-adopciones").then((m) => m.MisAdopciones), {
  ssr: false,
  loading: () => <Silueta />,
});
