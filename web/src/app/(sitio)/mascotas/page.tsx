import type { Metadata } from "next";
import { CatalogoCliente } from "@/components/catalogo/catalogo-cliente";

export const metadata: Metadata = {
  title: "Mascotas en adopción · MatchPatitas",
  description: "Perros, gatos y conejos de albergues verificados que buscan hogar.",
};

export default function PaginaMascotas() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 lg:py-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Mascotas que buscan hogar</h1>
        <p className="text-lg text-muted-foreground">
          Todas viven en albergues verificados. Filtra por especie, tamaño, edad o distrito.
        </p>
      </div>
      <CatalogoCliente />
    </main>
  );
}
