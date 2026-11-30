import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Aviso({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-14">
      <h1 className="text-3xl font-extrabold">{titulo}</h1>
      <div className="flex flex-col gap-4 text-lg">{children}</div>
    </main>
  );
}

/** Para las pantallas que necesitan cuenta; al ingresar vuelve a «siguiente». */
export function PideIngresar({ titulo, texto, siguiente }: { titulo: string; texto: string; siguiente: string }) {
  return (
    <Aviso titulo={titulo}>
      <p>{texto}</p>
      <Link
        href={`/ingresar?siguiente=${encodeURIComponent(siguiente)}`}
        className={cn(buttonVariants({ variant: "cta", size: "lg" }), "self-start")}
      >
        Ingresar o crear cuenta
      </Link>
    </Aviso>
  );
}
