import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Cuenta } from "@/components/sitio/cuenta";
import { MenuMovil } from "@/components/sitio/menu-movil";
import { cn } from "@/lib/utils";

// «Mis adopciones» y el panel del albergue van en el menú de la cuenta.
const ENLACES = [
  { href: "/mascotas", texto: "Mascotas" },
  { href: "/#como-funciona", texto: "Cómo funciona" },
  { href: "/#seguimiento", texto: "Seguimiento" },
  { href: "/#teleconsulta", texto: "Teleconsulta y Plan" },
  { href: "/albergues", texto: "Albergues" },
];

export function Encabezado() {
  return (
    <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2">
        <Link href="/" aria-label="MatchPatitas, inicio" className="shrink-0">
          {/* El logo es un JPEG con fondo blanco: multiply lo funde con el fondo crema. */}
          <Image src="/logo-matchpatitas.jpg" alt="" width={658} height={494} priority className="h-12 w-auto mix-blend-multiply" />
        </Link>
        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {ENLACES.map(({ href, texto }) => (
            <Link key={href} href={href} className={buttonVariants({ variant: "ghost" })}>
              {texto}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="hidden lg:block">
            <Cuenta />
          </div>
          <Link href="/chat" className={cn(buttonVariants({ variant: "cta" }), "hidden sm:inline-flex")}>
            Encontrar mi match
          </Link>
          <MenuMovil enlaces={ENLACES} />
        </div>
      </div>
    </header>
  );
}
