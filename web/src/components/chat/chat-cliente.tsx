"use client";

import dynamic from "next/dynamic";
import { Silueta } from "@/components/silueta";

// El chat lee el avance guardado en el dispositivo, así que solo se dibuja en el navegador.
export const ChatCliente = dynamic(() => import("./chat").then((m) => m.Chat), {
  ssr: false,
  loading: () => <Silueta />,
});
