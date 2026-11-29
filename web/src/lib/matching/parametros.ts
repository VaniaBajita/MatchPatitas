import type { FactorId, MotivoModerado } from "./tipos";

// Valores aprobados para el prototipo. Todo el motor los lee de aquí.

// A igual peso, el orden de esta lista decide qué razones se muestran primero.
export const PESOS: Record<FactorId, number> = {
  tiempo: 20,
  personalidad: 15,
  espacio: 15,
  energia: 15,
  convivencia: 15,
  experiencia: 10,
  presupuesto: 10,
};

/** Desde este porcentaje es buen match (diagrama del Flujo 1). */
export const UMBRAL_BUEN_MATCH = 70;

export const EDAD_MINIMA = 18;

/**
 * Soles al mes. Debajo del mínimo es riesgo grave; entre el mínimo y el
 * ajustado, moderado. Estimado propio para un gato o perro pequeño en Lima.
 */
export const PRESUPUESTO_MINIMO = 80;
export const PRESUPUESTO_AJUSTADO = 120;

/** Más horas sola que esto es riesgo moderado, sea cual sea la mascota. */
export const HORAS_SOLA_RIESGO = 8;

export const PENALIZACIONES: Record<MotivoModerado, number> = {
  vivienda_no_permite: 10,
  mucho_tiempo_sola: 10,
  presupuesto_ajustado: 5,
};

/** Hasta esta edad es cachorro y pide algo de experiencia aunque el albergue no lo marque. */
export const MESES_CACHORRO = 6;
