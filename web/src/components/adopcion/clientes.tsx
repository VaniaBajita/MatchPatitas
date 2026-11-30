"use client";

import dynamic from "next/dynamic";
import { Silueta } from "@/components/silueta";

// Leen el test guardado en el dispositivo y la sesión de Supabase, así que
// solo se dibujan en el navegador.

export const PostularCliente = dynamic(() => import("./postular").then((m) => m.Postular), {
  ssr: false,
  loading: () => <Silueta />,
});

export const MisAdopcionesCliente = dynamic(() => import("./mis-adopciones").then((m) => m.MisAdopciones), {
  ssr: false,
  loading: () => <Silueta />,
});

export const PanelCliente = dynamic(() => import("./panel").then((m) => m.Panel), {
  ssr: false,
  loading: () => <Silueta />,
});

export const IngresarCliente = dynamic(() => import("../cuenta/ingresar").then((m) => m.Ingresar), {
  ssr: false,
  loading: () => <Silueta />,
});
