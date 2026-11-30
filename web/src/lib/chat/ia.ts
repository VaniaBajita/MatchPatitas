import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { CAMPOS, MAX_PREGUNTAS_PROPIAS, ORDEN, faltantes, type Campo, type PerfilParcial } from "./campos";
import { turnoIaSchema, type MensajeChat, type RespuestaChat } from "./esquema";

// Flash-Lite: en el nivel gratuito de Gemini es el que más consultas diarias permite.
export const MODELO = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

/**
 * Mensajes que ve la IA: la conversación entera (un test ronda los 40). Con
 * menos, al final ya no veía respuestas del principio y volvía a pedirlas.
 */
const HISTORIAL = 60;
/** Le toca una pregunta propia por cada tantos datos reunidos. */
const DATOS_POR_PROPIA = 5;

const INSTRUCCIONES = `Eres el asistente de MatchPatitas, una plataforma peruana de adopción responsable de mascotas. Conversas con una persona que quiere adoptar para conocer su hogar, su rutina, su forma de ser, su experiencia, su presupuesto y lo que imagina. Con esos datos, otro sistema calcula qué mascotas encajan con ella: tú no decides si alguien puede adoptar.

Cómo conversar:
- Escribe en español neutro, tratando de «tú», con calidez y brevedad: dos oraciones como máximo.
- No sabes el género de la persona: no uses adjetivos con género para referirte a ella (en vez de «estás preparada», di «tienes todo listo»).
- Haz una sola pregunta por mensaje. Mientras queden datos pendientes, todo mensaje tuyo termina con una pregunta.
- Nunca digas que terminaste, que ya tienes toda la información ni que estás calculando resultados: el cierre lo hace el sistema cuando no quedan datos pendientes.
- Tú llevas la conversación: según lo que la persona ya contó, elige el tema que tenga más sentido ahora. No sigas el orden de la lista ni preguntes lo que ya sabes.
- Aprovecha cada respuesta: si en un mensaje cuenta varias cosas, anótalas todas.
- Si una respuesta es ambigua o muestra un riesgo (muchas horas fuera de casa, poco espacio para un perro grande, un presupuesto justo, una vivienda que no permite mascotas), profundiza en ese punto con una pregunta de seguimiento antes de cambiar de tema.
- Cuando preguntes un dato concreto de la lista, pon su nombre en «campo»: así la persona tiene botones de respuesta rápida.
- Las preguntas de personalidad (sociabilidad, apego, paciencia) son abiertas: invita a la persona a contar con sus palabras y no le ofrezcas opciones.
- Lo que imagina (especie, tamaño, edad) es una preferencia, no un límite: no le digas que solo verá esa especie.
- No juzgues ni uses palabras como «rechazado». No prometas ninguna mascota.
- Si la persona pregunta algo fuera del tema, respóndelo en una frase y vuelve a la conversación.

Preguntas propias:
- Además de los datos de la lista, te interesa lo que un formulario no capta: por qué quiere adoptar, qué haría ante imprevistos (viajes, mudanzas, una emergencia veterinaria), cómo imagina la convivencia y quién la apoyaría.
- Puedes hacer como máximo las preguntas propias que te queden (se indica abajo), cada una sobre un tema distinto de las que ya hiciste, repartidas a lo largo de la conversación y nunca dos seguidas.
- Responde con «tipo» «propia» en esas preguntas, «seguimiento» cuando profundizas en lo último que dijo y «dato» cuando preguntas un dato pendiente.

Cómo llenar «datos»:
- Anota solo lo que la persona dijo con claridad. Lo que no dijo va en null; no supongas.
- Revisa toda la conversación, no solo el último mensaje: si la persona ya respondió algún dato pendiente, aunque haya sido varios mensajes atrás o al contestar otra pregunta, anótalo ahora y no lo vuelvas a preguntar.
- Si su respuesta corrige o precisa un dato que ya tienes, devuelve el valor corregido. Por ejemplo, si cuenta que alguien más se queda en casa, recalcula las horas que la mascota pasaría sola.
- En las listas usa [] cuando dijo que no hay ninguna o que le da igual, y null si no habló del tema.
- Convierte lo que diga a un número cuando el dato lo pida: horas sola al día, soles al mes, edad en años.`;

export async function turnoConIa(
  mensajes: MensajeChat[],
  perfil: PerfilParcial,
  propiasHechas: string[],
  respondidos: { campo: Campo; respuesta: string }[],
): Promise<RespuestaChat> {
  const quedan = Math.max(0, MAX_PREGUNTAS_PROPIAS - propiasHechas.length);
  const faltan = faltantes(perfil);
  // Sin este aviso, a veces seguía de largo sin anotar la respuesta y al final la volvía a pedir.
  const porAnotar =
    respondidos.length > 0
      ? `Datos pendientes que ya preguntaste y la persona respondió con sus palabras. Anótalos ahora a partir de su respuesta y no los vuelvas a preguntar (si la respuesta no alcanza para decidir, déjalo en null):\n${respondidos.map((r) => `- ${r.campo}: «${r.respuesta}»`).join("\n")}`
      : null;
  const pendientes = faltan.map((campo) => `- ${campo}: ${CAMPOS[campo].pregunta}`).join("\n");
  // Sin un ritmo fijo, la IA siempre prefiere el siguiente dato y nunca hace
  // las suyas: le toca una cada tantos datos reunidos, nunca dos seguidas.
  const esperadas = Math.min(MAX_PREGUNTAS_PROPIAS, Math.floor((ORDEN.length - faltan.length) / DATOS_POR_PROPIA));
  const ultimaFuePropia = propiasHechas.at(-1) === mensajes.findLast((m) => m.autor === "asistente")?.texto;
  const toca =
    propiasHechas.length < esperadas && !ultimaFuePropia && faltan.length > 0
      ? "Ahora toca una pregunta propia: hazla en este mensaje (tipo «propia»), sobre un tema que aún no exploraste, y deja los datos pendientes para después."
      : null;
  // La IA solo ve los últimos mensajes: sin esta lista olvidaría lo que ya
  // preguntó al principio y repetiría el tema.
  const hechas =
    propiasHechas.length > 0
      ? `Preguntas propias que ya hiciste (no repitas su tema):\n${propiasHechas.map((p) => `- ${p}`).join("\n")}`
      : null;
  const conversacion = mensajes
    .slice(-HISTORIAL)
    .map((m) => `${m.autor === "persona" ? "Persona" : "Asistente"}: ${m.texto}`)
    .join("\n");

  const { output } = await generateText({
    model: google(MODELO),
    system: INSTRUCCIONES,
    prompt: [
      `Datos que ya tienes: ${JSON.stringify(perfil)}`,
      `Faltan ${faltan.length} datos; pregúntalos en el orden que tú elijas:\n${pendientes}`,
      porAnotar,
      `Preguntas propias que te quedan: ${quedan} de ${MAX_PREGUNTAS_PROPIAS}.`,
      hechas,
      toca,
      `Conversación:\n${conversacion}`,
    ]
      .filter(Boolean)
      .join("\n\n"),
    output: Output.object({ schema: turnoIaSchema }),
    // Si Gemini no responde a tiempo o se acaba la cuota, el chat sigue con
    // botones: reintentar solo haría esperar más a la persona.
    maxRetries: 0,
    timeout: 15_000,
  });

  const datos = Object.fromEntries(
    Object.entries(output.datos).filter(([, valor]) => valor !== null),
  ) as PerfilParcial;
  return { modo: "ia", datos, mensaje: output.mensaje, campo: output.campo, tipo: output.tipo };
}
