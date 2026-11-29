import type { Metadata } from "next";
import { ComparadorCliente } from "@/components/comparar/comparador-cliente";

export const metadata: Metadata = {
  title: "Compara mascotas · MatchPatitas",
};

export default function PaginaComparar() {
  return <ComparadorCliente />;
}
