import Image from "next/image";
import { Cat, Dog, Rabbit } from "lucide-react";
import { cn } from "@/lib/utils";
import type { MascotaCatalogo } from "@/lib/catalogo/tipos";

const SILUETA = { perro: Dog, gato: Cat, conejo: Rabbit };

export function FotoMascota({
  mascota,
  foto = mascota.fotos[0],
  sizes,
  prioridad = false,
  className,
}: {
  mascota: MascotaCatalogo;
  foto?: string;
  /** Ancho con que se muestra, para que Next elija el tamaño de imagen adecuado. */
  sizes: string;
  prioridad?: boolean;
  className?: string;
}) {
  if (!foto) {
    const Icono = SILUETA[mascota.especie];
    return (
      <div
        role="img"
        aria-label={`${mascota.nombre}, sin foto todavía`}
        className={cn("flex items-center justify-center bg-secondary text-brand-green/50", className)}
      >
        <Icono className="size-1/3" aria-hidden />
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden bg-secondary", className)}>
      <Image
        src={foto}
        alt={`Foto de ${mascota.nombre}`}
        fill
        sizes={sizes}
        priority={prioridad}
        className="object-cover"
      />
    </div>
  );
}
