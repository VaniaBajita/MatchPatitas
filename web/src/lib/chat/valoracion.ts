import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { MASCOTAS } from "@/lib/catalogo/demo";
import { ESPECIE, edadTexto } from "@/lib/catalogo/formato";
import { rankear } from "@/lib/matching/motor";
import type { PerfilAdoptante } from "@/lib/matching/tipos";
import {
  conRecomendacionSchema,
  valoracionSchema,
  type MensajeChat,
  type Recomendacion,
  type Valoracion,
} from "./esquema";
import { MODELO } from "./ia";

const INSTRUCCIONES = `Eres el asistente de MatchPatitas, una plataforma peruana de adopción responsable de mascotas. Lees la conversación completa de un test y haces dos cosas.

1. Una valoración breve y cálida de qué tan preparada está la persona para adoptar: su responsabilidad, cómo piensa resolver los imprevistos y si sus expectativas son realistas.
2. Una recomendación: entre las mascotas candidatas, que ya vienen ordenadas por la fórmula de compatibilidad, eliges la que mejor encaja con lo que la persona te contó. No cambias los porcentajes.

Cómo elegir la recomendación:
- La fórmula no sabe qué quiere hacer la persona con su mascota; tú sí. Fíjate en eso (salir a correr, pasear mucho, que la acompañe a todas partes, una vida tranquila en casa) y en qué especie lo hace de verdad: un gato o un conejo no acompañan a correr ni de aventuras.
- Lee la descripción de cada candidata y elige la más coherente con la vida que contó, aunque no sea la primera de la lista ni de la especie que imaginaba.
- Si varias encajan igual de bien, elige la de mayor porcentaje. Si la conversación no da pistas claras, elige la primera.

- Escribe en español neutro, tratando de «tú».
- No sabes el género de la persona: no uses adjetivos con género para referirte a ella.
- Básate solo en lo que dijo en la conversación; no inventes.
- No decides si puede adoptar ni prometes la adopción.
- Los puntos a cuidar van en tono constructivo. Nunca uses palabras como «rechazado».`;

/** Máximo de fortalezas y de puntos a cuidar que se muestran. */
const MAX_PUNTOS = 3;
/** Mascotas mejor puntuadas entre las que la IA elige su recomendación. */
const CANDIDATAS = 8;

export async function valorarConIa(mensajes: MensajeChat[], perfil: PerfilAdoptante): Promise<Valoracion> {
  const candidatas = rankear(perfil, MASCOTAS).resultados.slice(0, CANDIDATAS);
  const ids = candidatas.map((r) => r.mascota.id);
  const lista = candidatas
    .map(
      ({ mascota: m, porcentaje, razones, debesSaber }) =>
        `- ${m.id}: ${m.nombre}, ${ESPECIE[m.especie].toLowerCase()} de ${edadTexto(m.edadMeses)}, ${porcentaje} % de compatibilidad. ${m.descripcion} Razones: ${razones.map((r) => r.texto).join("; ") || "—"}. Debes saber: ${debesSaber ?? "—"}.`,
    )
    .join("\n");
  const conversacion = mensajes
    .map((m) => `${m.autor === "persona" ? "Persona" : "Asistente"}: ${m.texto}`)
    .join("\n");

  const { output } = await generateText({
    model: google(MODELO),
    system: INSTRUCCIONES,
    prompt: `Datos del test: ${JSON.stringify(perfil)}\n\nMascotas candidatas:\n${lista}\n\nConversación:\n${conversacion}`,
    output: Output.object({
      schema: ids.length > 0 ? conRecomendacionSchema(ids as [string, ...string[]]) : valoracionSchema,
    }),
    maxRetries: 0,
    timeout: 20_000,
  });

  const { fortalezas, aCuidar, preparacion, resumen, consejo } = output;
  const valoracion: Valoracion = {
    preparacion,
    resumen,
    consejo,
    fortalezas: fortalezas.slice(0, MAX_PUNTOS),
    aCuidar: aCuidar.slice(0, MAX_PUNTOS),
  };
  if ("recomendacion" in output) {
    // El razonamiento previo solo sirve para elegir; se muestra la elección y su motivo.
    // El esquema es uno u otro según haya candidatas, y TS pierde el tipo; ya viene validado.
    const { mascotaId, motivo } = output.recomendacion as Recomendacion;
    valoracion.recomendacion = { mascotaId, motivo };
  }
  return valoracion;
}
