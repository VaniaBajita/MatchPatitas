import { PUNTAJES, distanciaDeRitmo } from "./factores";
import { ENCAJA, PESOS, UMBRAL_BUEN_MATCH } from "./parametros";
import { evaluarRiesgo } from "./riesgo";
import { aviso, razon } from "./textos";
import type {
  Exclusion,
  Factor,
  FactorId,
  Mascota,
  PerfilAdoptante,
  Ranking,
  Razon,
  ResultadoMatch,
} from "./tipos";

/** De mayor a menor peso: decide qué razones y qué aviso se muestran primero. */
const FACTORES = (Object.keys(PESOS) as FactorId[]).sort((a, b) => PESOS[b] - PESOS[a]);
const PESO_TOTAL = Object.values(PESOS).reduce((suma, peso) => suma + peso, 0);

export function calcularMatch<M extends Mascota>(
  perfil: PerfilAdoptante,
  mascota: M,
  penalizacion = 0,
): ResultadoMatch<M> {
  const factores: Factor[] = FACTORES.map((id) => ({
    id,
    peso: PESOS[id],
    puntaje: PUNTAJES[id](perfil, mascota),
  }));
  const obtenido = factores.reduce((suma, f) => suma + f.peso * f.puntaje, 0);
  const porcentaje = Math.max(0, Math.round((obtenido / PESO_TOTAL) * 100) - penalizacion);

  const razones = factores
    .filter((f) => f.puntaje >= ENCAJA)
    .map((f) => ({ factor: f.id, texto: razon(f.id, perfil, mascota) }))
    .filter((r): r is Razon => r.texto !== null)
    .slice(0, 3);

  // El aviso sale del factor que más puntos le quita al match.
  const peor = factores
    .filter((f) => f.puntaje < ENCAJA)
    .sort((a, b) => b.peso * (1 - b.puntaje) - a.peso * (1 - a.puntaje))[0];
  const debesSaber = peor ? aviso(peor.id, perfil, mascota) : (mascota.debesSaber ?? null);

  return {
    mascota,
    porcentaje,
    buenMatch: porcentaje >= UMBRAL_BUEN_MATCH,
    factores,
    razones,
    debesSaber,
  };
}

export function rankear<M extends Mascota>(perfil: PerfilAdoptante, mascotas: M[]): Ranking<M> {
  const riesgo = evaluarRiesgo(perfil);
  const resultados: ResultadoMatch<M>[] = [];
  const excluidas: Exclusion<M>[] = [];

  for (const mascota of mascotas) {
    if (perfil.alergias.includes(mascota.especie)) excluidas.push({ mascota, motivo: "alergia" });
    else resultados.push(calcularMatch(perfil, mascota, riesgo.penalizacion));
  }

  // A igual porcentaje va primero la mascota cuya energía se parece más al ritmo
  // de la persona; si aún empatan, el orden alfabético deja el ranking estable.
  resultados.sort(
    (a, b) =>
      b.porcentaje - a.porcentaje ||
      distanciaDeRitmo(perfil, a.mascota) - distanciaDeRitmo(perfil, b.mascota) ||
      a.mascota.nombre.localeCompare(b.mascota.nombre, "es"),
  );
  return { riesgo, resultados, excluidas, hayBuenMatch: resultados.some((r) => r.buenMatch) };
}
