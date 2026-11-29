import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { CAMPOS, MAX_PREGUNTAS_PROPIAS, faltantes, type Bloque, type PerfilParcial } from "./campos";
import { turnoIaSchema, type MensajeChat, type RespuestaChat } from "./esquema";

// Flash-Lite: en el nivel gratuito de Gemini es el que más consultas diarias permite.
export const MODELO = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

/** Mensajes recientes que ve la IA: alcanzan para seguir el hilo sin gastar de más. */
const HISTORIAL = 16;

const INSTRUCCIONES = `Eres el asistente de MatchPatitas, una plataforma peruana de adopción responsable de mascotas. Conversas con una persona que quiere adoptar para conocer su hogar, su rutina, su forma de ser, su experiencia y su presupuesto. Con esos datos, otro sistema calcula qué mascotas encajan con ella: tú no recomiendas mascotas ni decides si alguien puede adoptar.

Cómo conversar:
- Escribe en español neutro, tratando de «tú», con calidez y brevedad: dos oraciones como máximo.
- No sabes el género de la persona: no uses adjetivos con género para referirte a ella (en vez de «estás preparada», di «tienes todo listo»).
- Haz una sola pregunta por mensaje.
- Si la respuesta es ambigua o muestra un riesgo (muchas horas fuera de casa, poco espacio para un perro grande, un presupuesto justo, una vivienda que no permite mascotas), profundiza en ese punto con una pregunta de seguimiento antes de cambiar de tema.
- Si no, pregunta por el primer dato pendiente de la lista.
- Las preguntas de personalidad (sociabilidad, apego, paciencia) son abiertas: invita a la persona a contar con sus palabras y no le ofrezcas opciones.
- No juzgues ni uses palabras como «rechazado». No prometas ninguna mascota.
- Si la persona pregunta algo fuera del tema, respóndelo en una frase y vuelve a la conversación.

Preguntas propias:
- Además de los datos de la lista, te interesa lo que un formulario no capta: por qué quiere adoptar, qué haría ante imprevistos (viajes, mudanzas, una emergencia veterinaria), cómo imagina la convivencia y quién la apoyaría.
- Puedes hacer como máximo las preguntas propias que te queden (se indica abajo), cada una sobre un tema distinto de las que ya hiciste y nunca dos seguidas. El mejor momento es cuando la persona termina un bloque.
- Responde con «tipo» «propia» en esas preguntas, «seguimiento» cuando profundizas en lo último que dijo y «dato» cuando preguntas un dato pendiente.

Cómo llenar «datos»:
- Anota solo lo que la persona dijo con claridad en su último mensaje. Lo que no dijo va en null; no supongas.
- Si su respuesta corrige o precisa un dato que ya tienes, devuelve el valor corregido. Por ejemplo, si cuenta que alguien más se queda en casa, recalcula las horas que la mascota pasaría sola.
- En las listas (otras mascotas, alergias, especies buscadas) usa [] cuando dijo que no hay ninguna, y null si no habló del tema.
- Convierte lo que diga a un número cuando el dato lo pida: horas sola al día, soles al mes, edad en años.`;

export async function turnoConIa(
  mensajes: MensajeChat[],
  perfil: PerfilParcial,
  { propiasHechas, cierreDeBloque }: { propiasHechas: string[]; cierreDeBloque: Bloque | null },
): Promise<RespuestaChat> {
  const quedan = Math.max(0, MAX_PREGUNTAS_PROPIAS - propiasHechas.length);
  // La IA solo ve los últimos mensajes: sin esta lista olvidaría lo que ya
  // preguntó al principio y repetiría el tema.
  const hechas =
    propiasHechas.length > 0
      ? `Preguntas propias que ya hiciste (no repitas su tema):\n${propiasHechas.map((p) => `- ${p}`).join("\n")}`
      : null;
  const pendientes = faltantes(perfil)
    .map((campo) => `- ${campo}: ${CAMPOS[campo].pregunta}`)
    .join("\n");
  const conversacion = mensajes
    .slice(-HISTORIAL)
    .map((m) => `${m.autor === "persona" ? "Persona" : "Asistente"}: ${m.texto}`)
    .join("\n");
  const cierre = cierreDeBloque
    ? `La persona acaba de terminar el bloque «${cierreDeBloque}» respondiendo con botones. Comenta en una frase lo que contó y ${
        quedan > 0
          ? "haz una pregunta propia sobre un tema que aún no exploraste."
          : "pregunta el primer dato pendiente."
      }`
    : null;

  const { output } = await generateText({
    model: google(MODELO),
    system: INSTRUCCIONES,
    prompt: [
      `Datos que ya tienes: ${JSON.stringify(perfil)}`,
      `Datos pendientes, en orden:\n${pendientes}`,
      `Preguntas propias que te quedan: ${quedan} de ${MAX_PREGUNTAS_PROPIAS}.`,
      hechas,
      cierre,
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
