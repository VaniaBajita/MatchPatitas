import { peticionChatSchema, type RespuestaChat } from "@/lib/chat/esquema";
import { turnoConIa } from "@/lib/chat/ia";
import { consumirIa, ipDe } from "@/lib/chat/limite";

// Un turno del test con IA. Sin clave, pasado el tope por visitante o si Gemini
// falla responde «guion» y el chat sigue con sus botones, para que la demo
// nunca se quede trabada.
export async function POST(request: Request) {
  const peticion = peticionChatSchema.safeParse(await request.json().catch(() => null));
  if (!peticion.success) {
    return Response.json({ error: "Petición inválida" }, { status: 400 });
  }

  const guion: RespuestaChat = { modo: "guion" };
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY || !consumirIa(ipDe(request))) {
    return Response.json(guion);
  }

  const { mensajes, perfil, propiasHechas, cierreDeBloque } = peticion.data;
  try {
    return Response.json(await turnoConIa(mensajes, perfil, { propiasHechas, cierreDeBloque }));
  } catch (error) {
    console.error("Chat con IA:", error);
    return Response.json(guion);
  }
}
