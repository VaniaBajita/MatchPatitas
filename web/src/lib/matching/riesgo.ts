import {
  EDAD_MINIMA,
  HORAS_SOLA_RIESGO,
  PENALIZACIONES,
  PRESUPUESTO_AJUSTADO,
  PRESUPUESTO_MINIMO,
} from "./parametros";
import type { MotivoGrave, MotivoModerado, PerfilAdoptante, Riesgo } from "./tipos";

// Reglas fijas: la IA solo extrae los datos, nunca decide si alguien puede adoptar.
export function evaluarRiesgo(perfil: PerfilAdoptante): Riesgo {
  const graves: MotivoGrave[] = [];
  if (perfil.edad < EDAD_MINIMA) graves.push("menor_de_edad");
  if (perfil.presupuestoMensual < PRESUPUESTO_MINIMO) graves.push("presupuesto_insuficiente");
  if (perfil.antecedentesAbandono) graves.push("antecedentes");

  const moderados: MotivoModerado[] = [];
  if (perfil.permiteMascotas !== "si") moderados.push("vivienda_no_permite");
  if (perfil.horasSola > HORAS_SOLA_RIESGO) moderados.push("mucho_tiempo_sola");
  if (
    perfil.presupuestoMensual >= PRESUPUESTO_MINIMO &&
    perfil.presupuestoMensual < PRESUPUESTO_AJUSTADO
  ) {
    moderados.push("presupuesto_ajustado");
  }

  const penalizacion = moderados.reduce((suma, motivo) => suma + PENALIZACIONES[motivo], 0);
  const nivel = graves.length > 0 ? "grave" : moderados.length > 0 ? "moderado" : "ninguno";
  return { nivel, graves, moderados, penalizacion };
}
