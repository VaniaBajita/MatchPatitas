import { z } from "zod";
import type { PerfilAdoptante } from "@/lib/matching/tipos";
import { ORDEN, type Campo, type PerfilParcial } from "./campos";

// Validan lo que llega del navegador y lo que devuelve la IA. Las descripciones
// son las instrucciones de la IA para cada dato.

const especie = z.enum(["perro", "gato", "conejo"]);

const campos = {
  especiesBuscadas: z.array(especie).describe("Especies que busca; [] si le da igual"),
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
    .describe("El dato que preguntas en tu mensaje; null si es una pregunta de seguimiento"),
});

export const mensajeChatSchema = z.object({
  autor: z.enum(["asistente", "persona"]),
  texto: z.string().max(800),
});
export type MensajeChat = z.infer<typeof mensajeChatSchema>;

export const peticionChatSchema = z.object({
  mensajes: z.array(mensajeChatSchema).min(1).max(80),
  perfil: perfilParcialSchema,
});

export type RespuestaChat =
  | { modo: "ia"; datos: PerfilParcial; mensaje: string; campo: Campo | null }
  | { modo: "guion" };
