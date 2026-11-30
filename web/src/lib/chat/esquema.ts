import { z } from "zod";
import type { PerfilAdoptante } from "@/lib/matching/tipos";
import { ORDEN, type Campo, type PerfilParcial } from "./campos";

// Validan lo que llega del navegador y lo que devuelve la IA. Las descripciones
// son las instrucciones de la IA para cada dato.

const especie = z.enum(["perro", "gato", "conejo"]);

const campos = {
  especiesBuscadas: z
    .array(especie)
    .describe("Especies que prefiere; [] si le da igual. Es una preferencia: igual se le pueden recomendar otras"),
  tamanosBuscados: z
    .array(z.enum(["pequeno", "mediano", "grande"]))
    .describe("Tamaños de adulto que prefiere; [] si le da igual"),
  edadesBuscadas: z
    .array(z.enum(["cachorro", "adulto", "senior"]))
    .describe("Edades que prefiere: cachorro (menos de 1 año), adulto o senior (7 años o más); [] si le da igual"),
  vivienda: z.enum(["departamento", "casa_sin_patio", "casa_con_patio"]),
  espacio: z
    .enum(["pequeno", "mediano", "amplio"])
    .describe("Tamaño de la vivienda: pequeno < 60 m², mediano 60–120 m², amplio > 120 m²"),
  permiteMascotas: z
    .enum(["si", "no", "no_sabe"])
    .describe("Si la vivienda o el contrato de alquiler permite mascotas"),
  horasSola: z.number().min(0).max(24).describe("Horas al día que la mascota pasaría sin nadie en casa"),
  tiempoActividad: z
    .enum(["bajo", "medio", "alto"])
    .describe("Tiempo diario para pasear o jugar: bajo < 30 min, medio 30–60 min, alto > 60 min"),
  sociabilidad: z
    .enum(["bajo", "medio", "alto"])
    .describe("Personalidad: bajo si prefiere planes tranquilos y pocas visitas; alto si es muy social, con visitas y salidas frecuentes"),
  apego: z
    .enum(["bajo", "medio", "alto"])
    .describe("Compañía que quiere de la mascota: bajo si prefiere que tenga su espacio; alto si quiere que lo siga a todos lados"),
  paciencia: z
    .enum(["bajo", "medio", "alto"])
    .describe("Paciencia para enseñar y ante travesuras: bajo si se frustraría rápido; alto si tendría mucha paciencia"),
  experiencia: z
    .enum(["ninguna", "alguna", "mucha"])
    .describe("ninguna: nunca tuvo mascota; alguna: hubo mascota en su familia; mucha: se hizo cargo de una"),
  ninos: z
    .enum(["no", "menores_de_6", "mayores_de_6"])
    .describe("Si viven niños en casa; si hay de ambas edades, menores_de_6"),
  otrasMascotas: z.array(especie).describe("Mascotas que ya tiene; [] si no tiene"),
  alergias: z.array(especie).describe("Especies a las que alguien en casa es alérgico; [] si nadie"),
  presupuestoMensual: z.number().min(0).describe("Soles al mes que puede destinar a la mascota"),
  antecedentesAbandono: z
    .boolean()
    .describe("true solo si contó que una mascota suya terminó en la calle o que la maltrató"),
  edad: z.number().int().min(0).max(120).describe("Edad de la persona en años"),
};

export const perfilSchema = z.object(campos) satisfies z.ZodType<PerfilAdoptante>;
export const perfilParcialSchema = perfilSchema.partial();

const datosIa = Object.fromEntries(
  Object.entries(campos).map(([clave, esquema]) => [clave, esquema.nullable()]),
) as { [K in keyof typeof campos]: z.ZodNullable<(typeof campos)[K]> };

export const turnoIaSchema = z.object({
  datos: z
    .object(datosIa)
    .describe(
      "Lo que la persona dijo claramente en su último mensaje, incluidas las correcciones a datos que ya tenías; null en todo lo demás",
    ),
  mensaje: z.string().describe("Tu respuesta: un comentario breve y una sola pregunta"),
  campo: z
    .enum(ORDEN)
    .nullable()
    .describe("El dato de la lista que preguntas en tu mensaje; null si es de seguimiento o propia"),
  tipo: z
    .enum(["dato", "seguimiento", "propia"])
    .describe(
      "dato: preguntas un dato pendiente; seguimiento: profundizas en lo último que dijo; propia: una pregunta tuya sobre motivación, imprevistos, expectativas o apoyo",
    ),
});

export type TipoPregunta = z.infer<typeof turnoIaSchema>["tipo"];

export const mensajeChatSchema = z.object({
  autor: z.enum(["asistente", "persona"]),
  texto: z.string().max(800),
});
export type MensajeChat = z.infer<typeof mensajeChatSchema>;

export const peticionChatSchema = z.object({
  mensajes: z.array(mensajeChatSchema).min(1).max(80),
  perfil: perfilParcialSchema,
  /** Preguntas propias que la IA ya hizo en este test, para que no repita tema. */
  propiasHechas: z.array(z.string().max(800)).max(10).default([]),
  /** Datos pendientes ya preguntados, con lo que respondió la persona, para que la IA los anote. */
  respondidos: z
    .array(z.object({ campo: z.enum(ORDEN), respuesta: z.string().max(800) }))
    .max(ORDEN.length)
    .default([]),
});

export type RespuestaChat =
  | { modo: "ia"; datos: PerfilParcial; mensaje: string; campo: Campo | null; tipo: TipoPregunta }
  /** Sin IA. «ocupada»: hay IA, pero pasó su tope de consultas por ahora. */
  | { modo: "guion"; ocupada?: boolean };

// Valoración y recomendación que la IA escribe al terminar el test. Se
// muestran; no cambian ningún porcentaje.
export const valoracionSchema = z.object({
  preparacion: z
    .enum(["alta", "media", "baja"])
    .describe("Qué tan preparada está para adoptar: responsabilidad, planes ante imprevistos y expectativas realistas"),
  resumen: z
    .string()
    .describe("Dos oraciones, tratando a la persona de «tú», sobre cómo encara la adopción, sin adjetivos con género"),
  fortalezas: z.array(z.string()).describe("Hasta tres fortalezas, en frases cortas"),
  aCuidar: z.array(z.string()).describe("Hasta tres puntos a cuidar, en tono constructivo y frases cortas"),
  consejo: z.string().describe("Un consejo práctico y concreto para sus primeras semanas con la mascota"),
});

/**
 * La IA elige solo entre las candidatas que le pasa la fórmula. Antes de elegir
 * escribe qué quiere hacer la persona y qué especies pueden hacerlo: sin ese
 * paso se quedaba con la primera de la lista aunque fuera un gato para alguien
 * que sale a correr.
 */
export function conRecomendacionSchema(candidatas: [string, ...string[]]) {
  return valoracionSchema.extend({
    recomendacion: z.object({
      loQueQuiereHacer: z
        .string()
        .describe("En una frase: qué quiere hacer la persona con su mascota, según la conversación"),
      especiesQuePuedenHacerlo: z
        .array(especie)
        .describe("Especies que de verdad pueden acompañarla en eso (un gato o un conejo no salen a correr); todas si nada lo limita"),
      mascotaId: z
        .enum(candidatas)
        .describe("La candidata de una de esas especies que mejor encaja; si hay varias, la de mayor porcentaje"),
      motivo: z
        .string()
        .describe("Dos oraciones, tratando de «tú», con lo que la persona te contó, sobre por qué esa mascota"),
    }),
  });
}

export interface Recomendacion {
  mascotaId: string;
  motivo: string;
}
export type Valoracion = z.infer<typeof valoracionSchema> & { recomendacion?: Recomendacion };

export const peticionValoracionSchema = z.object({
  mensajes: z.array(mensajeChatSchema).min(1).max(80),
  perfil: perfilSchema,
});
