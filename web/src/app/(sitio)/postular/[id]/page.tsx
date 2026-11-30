import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PostularCliente } from "@/components/adopcion/clientes";
import { Silueta } from "@/components/silueta";
import { MASCOTAS, buscarMascota } from "@/lib/catalogo/demo";

export function generateStaticParams() {
  return MASCOTAS.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: PageProps<"/postular/[id]">): Promise<Metadata> {
  const mascota = buscarMascota((await params).id);
  return { title: mascota ? `Postula para adoptar a ${mascota.nombre} · MatchPatitas` : "Postular · MatchPatitas" };
}

// Leer params fuera de Suspense frena la navegación; así se ve la silueta al instante.
export default function PaginaPostular({ params }: PageProps<"/postular/[id]">) {
  return (
    <Suspense fallback={<Silueta />}>
      <Contenido params={params} />
    </Suspense>
  );
}

async function Contenido({ params }: Pick<PageProps<"/postular/[id]">, "params">) {
  const { id } = await params;
  if (!buscarMascota(id)) notFound();
  return <PostularCliente mascotaId={id} />;
}
