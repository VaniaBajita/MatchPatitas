import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

// Portada provisional: muestra la marca mientras se construye el Flujo 1.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 px-4 py-16 text-center">
      <Image
        src="/logo-matchpatitas.jpg"
        alt="MatchPatitas"
        width={658}
        height={494}
        priority
        className="h-auto w-64"
      />
      <p className="max-w-sm text-lg text-muted-foreground">
        Adopta con la cabeza, no solo con el corazón.
      </p>
      <Link href="/chat" className={buttonVariants({ variant: "cta", size: "lg" })}>
        Encontrar mi mascota ideal
      </Link>
    </main>
  );
}
