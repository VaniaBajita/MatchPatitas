import type { Metadata } from "next";
import { MisAdopcionesCliente } from "@/components/adopcion/clientes";

export const metadata: Metadata = {
  title: "Mis adopciones · MatchPatitas",
};

export default function PaginaMisAdopciones() {
  return <MisAdopcionesCliente />;
}
