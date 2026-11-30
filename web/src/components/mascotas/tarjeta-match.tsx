import Link from "next/link";
import {
  Check,
  Clock,
  GraduationCap,
  Heart,
  House,
  Plus,
  Smile,
  Users,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { AnilloMatch } from "@/components/mascotas/anillo-match";
import { FotoMascota } from "@/components/mascotas/foto-mascota";
import { ESPECIE, edadTexto } from "@/lib/catalogo/formato";
import type { MascotaCatalogo } from "@/lib/catalogo/tipos";
import type { FactorId, ResultadoMatch } from "@/lib/matching/tipos";

const ICONO_FACTOR: Record<FactorId, LucideIcon> = {
  espacio: House,
  tiempo: Clock,
  energia: Zap,
  experiencia: GraduationCap,
  convivencia: Users,
  presupuesto: Wallet,
  personalidad: Smile,
  preferencias: Heart,
};

export function TarjetaMatch({
  resultado,
  comparando,
  puedeComparar,
  alComparar,
}: {
  resultado: ResultadoMatch<MascotaCatalogo>;
  comparando: boolean;
  /** Falso cuando ya hay el máximo elegido y esta no es una de ellas. */
  puedeComparar: boolean;
  alComparar: () => void;
}) {
  const { mascota, porcentaje, buenMatch, razones, debesSaber } = resultado;

  return (
    <Card className="gap-3 pt-0">
      <FotoMascota
        mascota={mascota}
        sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
        className="aspect-[4/3] w-full"
      />
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold">{mascota.nombre}</h3>
            <p className="text-muted-foreground">
              {ESPECIE[mascota.especie]} · {edadTexto(mascota.edadMeses)} · {mascota.albergue.distrito}
            </p>
          </div>
          <AnilloMatch porcentaje={porcentaje} buenMatch={buenMatch} />
        </div>

        {razones.length > 0 && (
          <ul className="flex flex-col gap-2">
            {razones.map(({ factor, texto }) => {
              const Icono = ICONO_FACTOR[factor];
              return (
                <li key={factor} className="flex items-start gap-2">
                  <Icono className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  {texto}
                </li>
              );
            })}
          </ul>
        )}

        {debesSaber && (
          <p className="rounded-lg bg-cta/15 px-3 py-2">
            <strong>Debes saber:</strong> {debesSaber}
          </p>
        )}
      </CardContent>
      <CardFooter className="gap-2">
        <Link href={`/mascota/${mascota.id}`} className={buttonVariants({ variant: "outline" })}>
          Ver ficha
        </Link>
        <Button
          variant={comparando ? "secondary" : "ghost"}
          aria-pressed={comparando}
          disabled={!puedeComparar}
          onClick={alComparar}
        >
          {comparando ? <Check data-icon="inline-start" aria-hidden /> : <Plus data-icon="inline-start" aria-hidden />}
          Comparar
        </Button>
      </CardFooter>
    </Card>
  );
}
