import type { Metadata } from "next";
import { PanelCliente } from "@/components/adopcion/clientes";

export const metadata: Metadata = {
  title: "Panel del albergue · MatchPatitas",
};

export default function PaginaPanel() {
  return <PanelCliente />;
}
