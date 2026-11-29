import { cn } from "@/lib/utils";

const RADIO = 26;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

export function AnilloMatch({
  porcentaje,
  buenMatch,
  className,
}: {
  porcentaje: number;
  buenMatch: boolean;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={`${porcentaje} % de compatibilidad`}
      className={cn("relative size-[4.5rem] shrink-0", className)}
    >
      <svg viewBox="0 0 64 64" className="size-full -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={RADIO} fill="none" strokeWidth="6" className="stroke-muted" />
        <circle
          cx="32"
          cy="32"
          r={RADIO}
          fill="none"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={CIRCUNFERENCIA}
          strokeDashoffset={CIRCUNFERENCIA * (1 - porcentaje / 100)}
          className={buenMatch ? "stroke-brand-green" : "stroke-brand-orange"}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold">
        {porcentaje}&nbsp;%
      </span>
    </div>
  );
}
