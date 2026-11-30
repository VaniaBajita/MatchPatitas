import { TarjetaMatch } from "@/components/mascotas/tarjeta-match";
import { MAX_COMPARAR } from "@/lib/chat/almacen";
import { AVISOS_MODERADO, PASOS_GRAVE } from "@/lib/chat/mensajes-riesgo";
import type { MascotaCatalogo } from "@/lib/catalogo/tipos";
import type { Especie, Ranking } from "@/lib/matching/tipos";

/** Cuántas mascotas se muestran en el chat. */
const MOSTRAR = 6;

const PLURAL: Record<Especie, string> = { perro: "perros", gato: "gatos", conejo: "conejos" };

export function Resultados({
  ranking,
  comparar,
  alAlternarComparar,
}: {
  ranking: Ranking<MascotaCatalogo>;
  comparar: string[];
  alAlternarComparar: (id: string) => void;
}) {
  const { riesgo, resultados, excluidas, hayBuenMatch } = ranking;
  const porAlergia = [...new Set(excluidas.map((e) => e.mascota.especie))];

  return (
    <section aria-label="Tus resultados" className="flex flex-col gap-4">
      {riesgo.nivel === "grave" && (
        <div className="rounded-2xl bg-cta/15 p-4">
          <h2 className="font-bold">Aún no es el momento, y esto es lo que puedes hacer</h2>
          <ul className="mt-2 list-disc pl-5">
            {riesgo.graves.map((motivo) => (
              <li key={motivo}>{PASOS_GRAVE[motivo]}</li>
            ))}
          </ul>
          <p className="mt-2">Mientras tanto, puedes conocer a las mascotas, aunque todavía no postular.</p>
        </div>
      )}

      {riesgo.nivel === "moderado" && (
        <div className="rounded-2xl bg-cta/15 p-4">
          <h2 className="font-bold">Ten en cuenta</h2>
          <ul className="mt-2 list-disc pl-5">
            {riesgo.moderados.map((motivo) => (
              <li key={motivo}>{AVISOS_MODERADO[motivo]}</li>
            ))}
          </ul>
          <p className="mt-2">Por eso bajamos un poco la compatibilidad.</p>
        </div>
      )}

      <h2 className="text-xl font-bold">Tus mejores matches</h2>

      {!hayBuenMatch && resultados.length > 0 && (
        <p className="text-muted-foreground">
          Por ahora ninguna llega al 70 % de compatibilidad. Estas son las más cercanas.
        </p>
      )}

      {porAlergia.length > 0 && (
        <p className="text-muted-foreground">
          No te mostramos {porAlergia.map((especie) => PLURAL[especie]).join(" ni ")} por la alergia que mencionaste.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {resultados.slice(0, MOSTRAR).map((resultado) => {
          const elegida = comparar.includes(resultado.mascota.id);
          return (
            <TarjetaMatch
              key={resultado.mascota.id}
              resultado={resultado}
              comparando={elegida}
              puedeComparar={elegida || comparar.length < MAX_COMPARAR}
              alComparar={() => alAlternarComparar(resultado.mascota.id)}
            />
          );
        })}
      </div>
    </section>
  );
}
