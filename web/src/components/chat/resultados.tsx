import { TarjetaMatch } from "@/components/mascotas/tarjeta-match";
import { MAX_COMPARAR } from "@/lib/chat/almacen";
import { MASCOTAS } from "@/lib/catalogo/demo";
import { rankear } from "@/lib/matching/motor";
import type { Especie, MotivoGrave, MotivoModerado, PerfilAdoptante } from "@/lib/matching/tipos";

/** Cuántas mascotas se muestran en el chat. */
const MOSTRAR = 5;

// Nunca decir «rechazado»: cada motivo trae algo concreto que la persona puede hacer.
const PASOS_GRAVE: Record<MotivoGrave, string> = {
  menor_de_edad:
    "Pídele a un adulto de tu familia que haga el test como titular; pueden adoptar juntos.",
  presupuesto_insuficiente:
    "Una mascota necesita al menos unos S/ 80 al mes. Cuando tengas ese margen, vuelve a hacer el test.",
  antecedentes:
    "Antes de adoptar, te recomendamos conversar con un albergue sobre tenencia responsable.",
};

const AVISOS_MODERADO: Record<MotivoModerado, string> = {
  vivienda_no_permite: "Confirma que tu vivienda permite mascotas antes de postular.",
  mucho_tiempo_sola:
    "Más de 8 horas sola es mucho para casi cualquier mascota. Piensa en quién podría acompañarla o pasearla.",
  presupuesto_ajustado:
    "Tu presupuesto es justo: considera también imprevistos, como una consulta veterinaria.",
};

const PLURAL: Record<Especie, string> = { perro: "perros", gato: "gatos", conejo: "conejos" };

export function Resultados({
  perfil,
  comparar,
  alAlternarComparar,
}: {
  perfil: PerfilAdoptante;
  comparar: string[];
  alAlternarComparar: (id: string) => void;
}) {
  const { riesgo, resultados, excluidas, hayBuenMatch } = rankear(perfil, MASCOTAS);
  const porAlergia = [
    ...new Set(excluidas.filter((e) => e.motivo === "alergia").map((e) => e.mascota.especie)),
  ];

  return (
    <section aria-label="Tus resultados" className="flex flex-col gap-4">
      {riesgo.nivel === "grave" && (
        <div className="rounded-xl bg-cta/15 p-4">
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
        <div className="rounded-xl bg-cta/15 p-4">
          <h2 className="font-bold">Ten en cuenta</h2>
          <ul className="mt-2 list-disc pl-5">
            {riesgo.moderados.map((motivo) => (
              <li key={motivo}>{AVISOS_MODERADO[motivo]}</li>
            ))}
          </ul>
          <p className="mt-2">Por eso bajamos un poco la compatibilidad.</p>
        </div>
      )}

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
