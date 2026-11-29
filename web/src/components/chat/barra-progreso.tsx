import { Progress, ProgressLabel } from "@/components/ui/progress";
import { progreso, type PerfilParcial } from "@/lib/chat/campos";

export function BarraProgreso({ perfil }: { perfil: PerfilParcial }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {progreso(perfil).map(({ bloque, hechos, total }) => (
        <Progress key={bloque} value={(hechos / total) * 100} className="gap-1">
          <ProgressLabel className="text-xs font-normal text-muted-foreground">{bloque}</ProgressLabel>
        </Progress>
      ))}
    </div>
  );
}
