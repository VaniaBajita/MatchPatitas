import type { Metadata } from "next";
import { CatalogoCliente } from "@/components/catalogo/catalogo-cliente";
import { Huellita } from "@/components/decoracion/huellita";
import { Ola } from "@/components/decoracion/ola";

export const metadata: Metadata = {
  title: "Mascotas en adopción · MatchPatitas",
  description: "Perros, gatos y conejos de albergues verificados que buscan hogar.",
};

export default function PaginaMascotas() {
  return (
    <main className="overflow-x-clip">
      <section className="relative overflow-clip bg-secondary">
        <Huellita className="absolute top-6 right-[8%] size-14 rotate-12 text-brand-green/25" />
        <Huellita className="absolute bottom-4 left-[45%] hidden size-10 -rotate-12 text-cta/50 sm:block" />
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 pt-10 pb-4">
          <h1 className="text-3xl font-extrabold sm:text-5xl">Mascotas que buscan hogar</h1>
          <p className="text-lg text-muted-foreground">
            Todas viven en albergues verificados. Filtra por especie, tamaño, edad o distrito.
          </p>
        </div>
      </section>
      <Ola className="-mt-px rotate-180 text-secondary" />
      <div className="mx-auto w-full max-w-6xl px-4 pt-4 pb-12">
        <CatalogoCliente />
      </div>
    </main>
  );
}
