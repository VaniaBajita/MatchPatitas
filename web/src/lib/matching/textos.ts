import { experienciaRequerida, puntajeConviveCon, puntajeNinos } from "./factores";
import type { Especie, FactorId, Mascota, Nivel, PerfilAdoptante, Vivienda } from "./tipos";

// Frases fijas por factor: el porcentaje y sus razones no dependen de la IA.

export const NOMBRE_FACTOR: Record<FactorId, string> = {
  espacio: "Espacio y vivienda",
  tiempo: "Tiempo y compañía",
  energia: "Energía y actividad",
  experiencia: "Experiencia",
  convivencia: "Convivencia",
  presupuesto: "Presupuesto",
};

const VIVIENDA: Record<Vivienda, string> = {
  departamento: "departamento",
  casa_sin_patio: "casa",
  casa_con_patio: "casa con patio",
};
const ENERGIA: Record<Nivel, string> = { bajo: "baja", medio: "media", alto: "alta" };
const PLURAL: Record<Especie, string> = { perro: "perros", gato: "gatos", conejo: "conejos" };

/** «niños», «niños y perros», «niños, perros y gatos». */
function enumerar(partes: string[]): string {
  if (partes.length <= 1) return partes[0] ?? "";
  return `${partes.slice(0, -1).join(", ")} y ${partes.at(-1)}`;
}

function actividad(m: Mascota): string {
  return m.especie === "perro" ? "paseos" : "jugar";
}

/** Terminación según el sexo: solo/sola, cachorro/cachorra. */
function o(m: Mascota): string {
  return m.sexo === "macho" ? "o" : "a";
}

/** Razón para un factor que encaja por completo; null si no aporta nada. */
export function razon(id: FactorId, p: PerfilAdoptante, m: Mascota): string | null {
  switch (id) {
    case "espacio":
      return `Energía ${ENERGIA[m.energia]}, ideal para ${VIVIENDA[p.vivienda]}`;
    case "tiempo":
      return p.horasSola <= 2
        ? "Tendrá compañía casi todo el día"
        : `Puede quedarse sol${o(m)} las ${p.horasSola} horas que estarás fuera`;
    case "energia":
      return `Su energía ${ENERGIA[m.energia]} va con tu tiempo para ${actividad(m)}`;
    case "experiencia":
      if (experienciaRequerida(m) > 0) return "Tu experiencia es justo lo que necesita";
      return p.experiencia === "ninguna" ? "Ideal para quien adopta por primera vez" : "Fácil de cuidar";
    case "convivencia": {
      const con = [
        ...(p.ninos !== "no" ? ["niños"] : []),
        ...p.otrasMascotas.map((especie) => PLURAL[especie]),
      ];
      return con.length > 0 ? `Se lleva bien con ${enumerar(con)}` : null;
    }
    case "presupuesto":
      return `Sus gastos, unos S/ ${m.costoMensual} al mes, entran en tu presupuesto`;
  }
}

/** Aviso honesto para un factor que no encaja del todo. */
export function aviso(id: FactorId, p: PerfilAdoptante, m: Mascota): string {
  switch (id) {
    case "espacio":
      return `Necesita más espacio del que ofrece tu ${VIVIENDA[p.vivienda]}`;
    case "tiempo":
      return `Tolera hasta ${m.horasSolaMax} horas sol${o(m)} y estarías fuera ${p.horasSola}`;
    case "energia":
      return `Su energía es ${ENERGIA[m.energia]}: necesita más tiempo de ${actividad(m)} del que tienes`;
    case "experiencia":
      return m.requiereExperiencia
        ? "Necesita a alguien con experiencia"
        : `Es cachorr${o(m)}: necesitará paciencia y entrenamiento`;
    case "convivencia": {
      if (puntajeNinos(p, m) < 1) {
        if (m.aptaNinos === "desconocido") return "Aún no se sabe cómo se lleva con niños";
        return m.aptaNinos === "mayores_de_6"
          ? "No se recomienda con niños menores de 6 años"
          : "No se recomienda con niños";
      }
      const especie =
        p.otrasMascotas.find((e) => puntajeConviveCon(m, e) < 1) ?? p.otrasMascotas[0];
      return m.conviveCon[especie] === "desconocido"
        ? `Aún no se sabe cómo se lleva con ${PLURAL[especie]}`
        : `No se lleva bien con ${PLURAL[especie]}`;
    }
    case "presupuesto":
      return `Sus gastos, unos S/ ${m.costoMensual} al mes, superan tu presupuesto`;
  }
}
