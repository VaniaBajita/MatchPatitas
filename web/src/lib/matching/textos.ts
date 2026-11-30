import {
  NIVEL,
  coincidencias,
  diferenciaDeEnergia,
  diferenciasDePersonalidad,
  experienciaRequerida,
  puntajeConviveCon,
  puntajeNinos,
} from "./factores";
import type { Especie, FactorId, Mascota, Nivel, PerfilAdoptante, Vivienda } from "./tipos";

// Frases fijas por factor: el porcentaje y sus razones no dependen de la IA.

export const NOMBRE_FACTOR: Record<FactorId, string> = {
  espacio: "Espacio y vivienda",
  tiempo: "Tiempo y compañía",
  energia: "Energía y actividad",
  experiencia: "Experiencia",
  convivencia: "Convivencia",
  presupuesto: "Presupuesto",
  personalidad: "Personalidad",
  preferencias: "Lo que buscas",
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

/** Razón para un factor que encaja; null si no aporta nada. */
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
    case "personalidad": {
      const trato = { bajo: `tranquil${o(m)}`, medio: "amigable", alto: "sociable" };
      const apego = { bajo: "independiente", medio: `cariños${o(m)}`, alto: `muy apegad${o(m)}` };
      return `Es ${trato[m.personalidad.sociabilidad]} y ${apego[m.personalidad.apego]}: va con tu forma de ser`;
    }
    case "preferencias": {
      const dijo = p.especiesBuscadas.length + p.tamanosBuscados.length + p.edadesBuscadas.length > 0;
      return dijo ? "Es justo lo que imaginabas" : null;
    }
  }
}

/** El rasgo en que la mascota más se aleja de la persona; ante empate, primero la paciencia. */
function avisoDePersonalidad(p: PerfilAdoptante, m: Mascota): string {
  const d = diferenciasDePersonalidad(p, m);
  const { sociabilidad, apego } = m.personalidad;

  if (d.paciencia >= d.sociabilidad && d.paciencia >= d.apego) {
    return "Necesitará mucha paciencia para aprender y adaptarse";
  }
  if (d.sociabilidad >= d.apego) {
    if (NIVEL[sociabilidad] > NIVEL[p.sociabilidad]) {
      return "Le encanta la gente: disfruta de las visitas y las salidas";
    }
    return sociabilidad === "bajo"
      ? "Prefiere la calma: necesita un hogar tranquilo, con pocas visitas"
      : "Prefiere un hogar tranquilo, con pocas visitas";
  }
  if (NIVEL[apego] > NIVEL[p.apego]) {
    return apego === "alto"
      ? `Es muy apegad${o(m)}: querrá estar contigo todo el tiempo`
      : "Busca más compañía de la que imaginas";
  }
  return apego === "bajo"
    ? "Es independiente: no siempre buscará tu compañía"
    : "Es más independiente de lo que buscas";
}

/** Primero lo que más pesa: la especie, luego el tamaño, luego la edad. */
function avisoDePreferencias(p: PerfilAdoptante, m: Mascota): string {
  const c = coincidencias(p, m);
  if (c.especie < 1) return "No es la especie que buscabas, pero encaja con tu forma de vida";
  if (c.tamano < 1) return "No tiene el tamaño que imaginabas";
  return "No tiene la edad que buscabas";
}

/** Aviso honesto para un factor que no encaja del todo. */
export function aviso(id: FactorId, p: PerfilAdoptante, m: Mascota): string {
  switch (id) {
    case "espacio":
      return `Necesita más espacio del que ofrece tu ${VIVIENDA[p.vivienda]}`;
    case "tiempo":
      return `Tolera hasta ${m.horasSolaMax} horas sol${o(m)} y estarías fuera ${p.horasSola}`;
    case "energia":
      return diferenciaDeEnergia(p, m) > 0
        ? `Tiene menos energía de la que buscas: es más bien tranquil${o(m)}`
        : `Su energía es ${ENERGIA[m.energia]}: necesita más tiempo de ${actividad(m)} del que tienes`;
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
    case "personalidad":
      return avisoDePersonalidad(p, m);
    case "preferencias":
      return avisoDePreferencias(p, m);
  }
}
