import { cn } from "@/lib/utils";

/**
 * Borde ondulado entre secciones: se pinta con el color del texto (el de la
 * sección siguiente) y deja ver el fondo de la anterior por arriba.
 */
export function Ola({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 80"
      preserveAspectRatio="none"
      fill="currentColor"
      aria-hidden
      className={cn("pointer-events-none -mb-px block h-8 w-full sm:h-14", className)}
    >
      <path d="M0 48C180 80 360 80 540 56S900 0 1080 16s270 48 360 40v24H0Z" />
    </svg>
  );
}
