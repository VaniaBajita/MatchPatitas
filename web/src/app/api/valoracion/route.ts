import { peticionValoracionSchema } from "@/lib/chat/esquema";
import { consumirIa, ipDe } from "@/lib/chat/limite";
import { iaSaturada } from "@/lib/chat/saturada";
import { valorarConIa } from "@/lib/chat/valoracion";

// Valoración y recomendación de la IA al terminar el test. Sin IA responde null
// y los resultados se muestran sin ellas; si la IA está ocupada pide reintentar.
export async function POST(request: Request) {
  const peticion = peticionValoracionSchema.safeParse(await request.json().catch(() => null));
  if (!peticion.success) {
    return Response.json({ error: "Petición inválida" }, { status: 400 });
  }

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) return Response.json({ valoracion: null });
  if (!consumirIa(ipDe(request))) return Response.json({ valoracion: null, reintentar: true });

  try {
    return Response.json({ valoracion: await valorarConIa(peticion.data.mensajes, peticion.data.perfil) });
  } catch (error) {
    console.error("Valoración con IA:", error);
    return Response.json({ valoracion: null, reintentar: iaSaturada(error) });
  }
}
