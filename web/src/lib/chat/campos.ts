import type { PerfilAdoptante } from "@/lib/matching/tipos";

// Lo que el test tiene que averiguar. Con IA, ella redacta las preguntas a su
// manera y profundiza; estas preguntas y botones son las del modo sin IA y le
// dicen a la IA qué falta. Tocar un botón guarda el dato sin consultar a la IA.

export type Campo = keyof PerfilAdoptante;
export type PerfilParcial = Partial<PerfilAdoptante>;
export type Bloque = "Lo que buscas" | "Hogar" | "Rutina" | "Personalidad" | "Experiencia" | "Presupuesto";

export interface Opcion<C extends Campo> {
  etiqueta: string;
  valor: PerfilAdoptante[C];
}

export interface DefinicionCampo<C extends Campo> {
  bloque: Bloque;
  pregunta: string;
  opciones: Opcion<C>[];
  /** Respuesta a «¿Por qué te pregunto esto?» en las preguntas delicadas. */
  porQue?: string;
  /** Se responde escribiendo; los botones solo aparecen si la IA no pudo interpretar. */
  abierta?: boolean;
}

// En el orden en que se pregunta.
export const CAMPOS: { [C in Campo]: DefinicionCampo<C> } = {
  especiesBuscadas: {
    bloque: "Lo que buscas",
    pregunta: "¿Qué mascota te imaginas en casa?",
    opciones: [
      { etiqueta: "Perro", valor: ["perro"] },
      { etiqueta: "Gato", valor: ["gato"] },
      { etiqueta: "Conejo", valor: ["conejo"] },
      { etiqueta: "Me da igual", valor: [] },
    ],
  },
  tamanosBuscados: {
    bloque: "Lo que buscas",
    pregunta: "¿De qué tamaño la imaginas cuando sea adulta?",
    opciones: [
      { etiqueta: "Pequeña", valor: ["pequeno"] },
      { etiqueta: "Mediana", valor: ["mediano"] },
      { etiqueta: "Grande", valor: ["grande"] },
      { etiqueta: "Me da igual", valor: [] },
    ],
  },
  edadesBuscadas: {
    bloque: "Lo que buscas",
    pregunta: "¿Prefieres un cachorro, una mascota adulta o una mayorcita?",
    opciones: [
      { etiqueta: "Cachorro", valor: ["cachorro"] },
      { etiqueta: "Adulta", valor: ["adulto"] },
      { etiqueta: "Mayorcita", valor: ["senior"] },
      { etiqueta: "Me da igual", valor: [] },
    ],
    porQue:
      "Los cachorros necesitan más tiempo y paciencia; los adultos y los mayores ya tienen su carácter formado y suelen adaptarse más rápido.",
  },
  vivienda: {
    bloque: "Hogar",
    pregunta: "¿En qué tipo de vivienda vives?",
    opciones: [
      { etiqueta: "Departamento", valor: "departamento" },
      { etiqueta: "Casa sin patio", valor: "casa_sin_patio" },
      { etiqueta: "Casa con patio", valor: "casa_con_patio" },
    ],
  },
  espacio: {
    bloque: "Hogar",
    pregunta: "¿Y qué tan grande es?",
    opciones: [
      { etiqueta: "Pequeña (menos de 60 m²)", valor: "pequeno" },
      { etiqueta: "Mediana (60 a 120 m²)", valor: "mediano" },
      { etiqueta: "Amplia (más de 120 m²)", valor: "amplio" },
    ],
  },
  permiteMascotas: {
    bloque: "Hogar",
    pregunta: "¿Tu vivienda permite mascotas? Si alquilas, piensa en lo que dice tu contrato.",
    opciones: [
      { etiqueta: "Sí", valor: "si" },
      { etiqueta: "No", valor: "no" },
      { etiqueta: "No estoy seguro", valor: "no_sabe" },
    ],
  },
  horasSola: {
    bloque: "Rutina",
    pregunta: "En un día normal, ¿cuántas horas estaría la mascota sin nadie en casa?",
    opciones: [
      { etiqueta: "Casi nunca estaría sola", valor: 1 },
      { etiqueta: "2 a 4 horas", valor: 4 },
      { etiqueta: "5 a 8 horas", valor: 8 },
      { etiqueta: "Más de 8 horas", valor: 10 },
    ],
  },
  tiempoActividad: {
    bloque: "Rutina",
    pregunta: "¿Cuánto tiempo al día tendrías para pasearla o jugar con ella?",
    opciones: [
      { etiqueta: "Menos de 30 minutos", valor: "bajo" },
      { etiqueta: "30 a 60 minutos", valor: "medio" },
      { etiqueta: "Más de una hora", valor: "alto" },
    ],
  },
  sociabilidad: {
    bloque: "Personalidad",
    pregunta: "Ahora cuéntame un poco de ti: ¿cómo es un fin de semana ideal para ti?",
    opciones: [
      { etiqueta: "Tranquilo en casa", valor: "bajo" },
      { etiqueta: "Un poco de todo", valor: "medio" },
      { etiqueta: "Con amigos, visitas y salidas", valor: "alto" },
    ],
    abierta: true,
  },
  apego: {
    bloque: "Personalidad",
    pregunta:
      "¿Te imaginas a tu mascota siguiéndote a todos lados o prefieres que tenga su propio espacio?",
    opciones: [
      { etiqueta: "Que tenga su espacio", valor: "bajo" },
      { etiqueta: "Un equilibrio", valor: "medio" },
      { etiqueta: "Que esté siempre conmigo", valor: "alto" },
    ],
    abierta: true,
  },
  paciencia: {
    bloque: "Personalidad",
    pregunta: "Si a tu mascota le cuesta aprender algo o hace una travesura, ¿cómo crees que reaccionarías?",
    opciones: [
      { etiqueta: "Me frustraría rápido", valor: "bajo" },
      { etiqueta: "Lo intentaría con calma", valor: "medio" },
      { etiqueta: "Le tendría toda la paciencia", valor: "alto" },
    ],
    porQue:
      "Algunas mascotas llegan con miedos o malos hábitos. Saber cuánta paciencia tienes nos ayuda a no recomendarte una que te supere.",
    abierta: true,
  },
  experiencia: {
    bloque: "Experiencia",
    pregunta: "¿Has tenido mascotas antes?",
    opciones: [
      { etiqueta: "Nunca", valor: "ninguna" },
      { etiqueta: "Sí, en casa de mi familia", valor: "alguna" },
      { etiqueta: "Sí, y yo me hacía cargo", valor: "mucha" },
    ],
  },
  ninos: {
    bloque: "Experiencia",
    pregunta: "¿Viven niños en tu casa?",
    opciones: [
      { etiqueta: "No", valor: "no" },
      { etiqueta: "Sí, menores de 6 años", valor: "menores_de_6" },
      { etiqueta: "Sí, de 6 años o más", valor: "mayores_de_6" },
    ],
  },
  otrasMascotas: {
    bloque: "Experiencia",
    pregunta: "¿Tienes otras mascotas ahora?",
    opciones: [
      { etiqueta: "No", valor: [] },
      { etiqueta: "Un perro", valor: ["perro"] },
      { etiqueta: "Un gato", valor: ["gato"] },
      { etiqueta: "Un conejo", valor: ["conejo"] },
    ],
  },
  alergias: {
    bloque: "Experiencia",
    pregunta: "¿Alguien en casa tiene alergia a algún animal?",
    opciones: [
      { etiqueta: "No", valor: [] },
      { etiqueta: "A los perros", valor: ["perro"] },
      { etiqueta: "A los gatos", valor: ["gato"] },
      { etiqueta: "A los conejos", valor: ["conejo"] },
    ],
  },
  antecedentesAbandono: {
    bloque: "Experiencia",
    pregunta: "Una pregunta que le hacemos a todos: ¿alguna vez una mascota tuya terminó en la calle?",
    opciones: [
      { etiqueta: "No, nunca", valor: false },
      { etiqueta: "Sí", valor: true },
    ],
    porQue:
      "Nos ayuda a acompañarte mejor y a que ninguna mascota vuelva a pasar por eso. Tu respuesta no se publica.",
  },
  presupuestoMensual: {
    bloque: "Presupuesto",
    pregunta: "¿Cuánto podrías destinar al mes a su comida, vacunas y cuidados?",
    opciones: [
      { etiqueta: "Menos de S/ 80", valor: 60 },
      { etiqueta: "S/ 80 a 120", valor: 100 },
      { etiqueta: "S/ 120 a 200", valor: 160 },
      { etiqueta: "Más de S/ 200", valor: 250 },
    ],
    porQue:
      "Una mascota pequeña cuesta unos S/ 80 al mes entre alimento, vacunas y desparasitación. Así te recomendamos una que puedas cuidar sin apuros.",
  },
  edad: {
    bloque: "Presupuesto",
    pregunta: "Por último, ¿cuántos años tienes?",
    opciones: [
      { etiqueta: "Menos de 18", valor: 17 },
      { etiqueta: "18 a 29", valor: 25 },
      { etiqueta: "30 a 49", valor: 40 },
      { etiqueta: "50 o más", valor: 55 },
    ],
    porQue: "Para adoptar hay que ser mayor de edad. Si eres menor, puedes hacer el test junto a un adulto.",
  },
};

export const ORDEN = Object.keys(CAMPOS) as Campo[];
export const BLOQUES: Bloque[] = ["Lo que buscas", "Hogar", "Rutina", "Personalidad", "Experiencia", "Presupuesto"];

/**
 * Preguntas que la IA puede hacer por su cuenta en todo el test (motivación,
 * imprevistos, expectativas, apoyo), además de los datos de la lista.
 */
export const MAX_PREGUNTAS_PROPIAS = 3;

export function bloqueCompleto(perfil: PerfilParcial, bloque: Bloque): boolean {
  return ORDEN.every((campo) => CAMPOS[campo].bloque !== bloque || perfil[campo] !== undefined);
}

export function opcionesDe(campo: Campo): Opcion<Campo>[] {
  return CAMPOS[campo].opciones as Opcion<Campo>[];
}

export function conDato<C extends Campo>(
  perfil: PerfilParcial,
  campo: C,
  valor: PerfilAdoptante[C],
): PerfilParcial {
  return { ...perfil, [campo]: valor };
}

export function faltantes(perfil: PerfilParcial): Campo[] {
  return ORDEN.filter((campo) => perfil[campo] === undefined);
}

export function estaCompleto(perfil: PerfilParcial): perfil is PerfilAdoptante {
  return faltantes(perfil).length === 0;
}

export function progreso(perfil: PerfilParcial) {
  return BLOQUES.map((bloque) => {
    const campos = ORDEN.filter((campo) => CAMPOS[campo].bloque === bloque);
    return {
      bloque,
      total: campos.length,
      hechos: campos.filter((campo) => perfil[campo] !== undefined).length,
    };
  });
}
