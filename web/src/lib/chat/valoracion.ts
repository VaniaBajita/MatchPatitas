import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import type { PerfilAdoptante } from "@/lib/matching/tipos";
import { valoracionSchema, type MensajeChat, type Valoracion } from "./esquema";
import { MODELO } from "./ia";

const INSTRUCCIONES = `Eres el asistente de MatchPatitas, una plataforma peruana de adopción responsable de mascotas. Lees la conversación completa de un test y escribes una valoración breve y cálida de qué tan preparada está la persona para adoptar: su responsabilidad, cómo piensa resolver los imprevistos y si sus expectativas son realistas.
- Escribe en español neutro, tratando de «tú».
- No sabes el género de la persona: no uses adjetivos con género para referirte a ella.
- Básate solo en lo que dijo en la conversación; no inventes.
- No decides si puede adoptar ni recomiendas mascotas: eso lo hace otro sistema.
- Los puntos a cuidar van en tono constructivo. Nunca uses palabras como «rechazado».`;

/** Máximo de fortalezas y de puntos a cuidar que se muestran. */
const MAX_PUNTOS = 3;

export async function valorarConIa(mensajes: MensajeChat[], perfil: PerfilAdoptante): Promise<Valoracion> {
  const conversacion = mensajes
    .map((m) => `${m.autor === "persona" ? "Persona" : "Asistente"}: ${m.texto}`)
    .join("\n");

  const { output } = await generateText({
    model: google(MODELO),
    system: INSTRUCCIONES,
    prompt: `Datos del test: ${JSON.stringify(perfil)}\n\nConversación:\n${conversacion}`,
    output: Output.object({ schema: valoracionSchema }),
    maxRetries: 0,
    timeout: 20_000,
  });

  return {
    ...output,
    fortalezas: output.fortalezas.slice(0, MAX_PUNTOS),
    aCuidar: output.aCuidar.slice(0, MAX_PUNTOS),
  };
}
