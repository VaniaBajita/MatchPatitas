import type { MotivoGrave, MotivoModerado } from "../matching/tipos";

// Nunca decir «rechazado»: cada motivo trae algo concreto que la persona puede hacer.

export const PASOS_GRAVE: Record<MotivoGrave, string> = {
  menor_de_edad:
    "Pídele a un adulto de tu familia que haga el test como titular; pueden adoptar juntos.",
  presupuesto_insuficiente:
    "Una mascota necesita al menos unos S/ 80 al mes. Cuando tengas ese margen, vuelve a hacer el test.",
  antecedentes:
    "Antes de adoptar, te recomendamos conversar con un albergue sobre tenencia responsable.",
};

/** Los mismos motivos, como alerta para el albergue que revisa la solicitud. */
export const ALERTAS_ALBERGUE: Record<MotivoModerado, string> = {
  vivienda_no_permite: "No confirmó que su vivienda permita mascotas",
  mucho_tiempo_sola: "La mascota pasaría más de 8 horas sola al día",
  presupuesto_ajustado: "Presupuesto justo: menos de S/ 120 al mes",
};

export const AVISOS_MODERADO: Record<MotivoModerado, string> = {
  vivienda_no_permite: "Confirma que tu vivienda permite mascotas antes de postular.",
  mucho_tiempo_sola:
    "Más de 8 horas sola es mucho para casi cualquier mascota. Piensa en quién podría acompañarla o pasearla.",
  presupuesto_ajustado:
    "Tu presupuesto es justo: considera también imprevistos, como una consulta veterinaria.",
};
