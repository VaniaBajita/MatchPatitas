import type { Metadata } from "next";
import { IngresarCliente } from "@/components/adopcion/clientes";

export const metadata: Metadata = {
  title: "Ingresar · MatchPatitas",
};

export default function PaginaIngresar() {
  return <IngresarCliente />;
}
