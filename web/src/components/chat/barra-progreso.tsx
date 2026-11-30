import { Progress, ProgressLabel } from "@/components/ui/progress";
import { progreso, type PerfilParcial } from "@/lib/chat/campos";

/**
 * Vertical en el panel lateral de PC, con el detalle de cada bloque. Horizontal
 * en celular: seis nombres no caben en 390 px, así que solo se nombra el actual.
 */
export function BarraProgreso({ perfil, vertical = false }: { perfil: PerfilParcial; vertical?: boolean }) {
  const bloques = progreso(perfil);

  if (vertical) {
    return (
      <div className="flex flex-col gap-4">
        {bloques.map(({ bloque, hechos, total }) => (
          <Progress key={bloque} value={(hechos / total) * 100} className="gap-1.5">
            <ProgressLabel>{bloque}</ProgressLabel>
            <span className="ml-auto text-sm text-muted-foreground tabular-nums">
              {hechos} de {total}
            </span>
          </Progress>
        ))}
      </div>
    );
  }

  const actual = bloques.findIndex(({ hechos, total }) => hechos < total);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="grid auto-cols-fr grid-flow-col gap-1.5">
        {bloques.map(({ bloque, hechos, total }) => (
          <Progress key={bloque} value={(hechos / total) * 100}>
            <ProgressLabel className="sr-only">{bloque}</ProgressLabel>
          </Progress>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {actual === -1
          ? "Test completo"
          : `${bloques[actual].bloque} · bloque ${actual + 1} de ${bloques.length}`}
      </p>
    </div>
  );
}
