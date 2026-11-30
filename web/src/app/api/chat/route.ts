import { peticionChatSchema, type RespuestaChat } from "@/lib/chat/esquema";
import { turnoConIa } from "@/lib/chat/ia";
import { consumirIa, ipDe } from "@/lib/chat/limite";
import { iaSaturada } from "@/lib/chat/saturada";

// Un turno del test con IA. Sin clave, pasado el tope o si Gemini falla responde
// «guion» y el chat sigue con sus botones, para que la demo nunca se trabe.
export async function POST(request: Request) {
  const peticion = peticionChatSchema.safeParse(await request.json().catch(() => null));
  if (!peticion.success) {
    return Response.json({ error: "Petición inválida" }, { status: 400 });
  }

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) return Response.json({ modo: "guion" } satisfies RespuestaChat);
  if (!consumirIa(ipDe(request))) return Response.json({ modo: "guion", ocupada: true } satisfies RespuestaChat);

  const { mensajes, perfil, propiasHechas, respondidos } = peticion.data;
  try {
    return Response.json(await turnoConIa(mensajes, perfil, propiasHechas, respondidos));
  } catch (error) {
    console.error("Chat con IA:", error);
    return Response.json({ modo: "guion", ocupada: iaSaturada(error) } satisfies RespuestaChat);
  }
}
