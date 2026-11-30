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

export const AVISOS_MODERADO: Record<MotivoModerado, string> = {
  vivienda_no_permite: "Confirma que tu vivienda permite mascotas antes de postular.",
  mucho_tiempo_sola:
    "Más de 8 horas sola es mucho para casi cualquier mascota. Piensa en quién podría acompañarla o pasearla.",
  presupuesto_ajustado:
    "Tu presupuesto es justo: considera también imprevistos, como una consulta veterinaria.",
};
