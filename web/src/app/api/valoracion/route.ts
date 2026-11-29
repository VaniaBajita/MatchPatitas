import { peticionValoracionSchema } from "@/lib/chat/esquema";
import { consumirIa, ipDe } from "@/lib/chat/limite";
import { valorarConIa } from "@/lib/chat/valoracion";

// Valoración de la IA al terminar el test. Si no hay IA responde null y los
// resultados se muestran sin ella.
export async function POST(request: Request) {
  const peticion = peticionValoracionSchema.safeParse(await request.json().catch(() => null));
  if (!peticion.success) {
    return Response.json({ error: "Petición inválida" }, { status: 400 });
  }

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY || !consumirIa(ipDe(request))) {
    return Response.json({ valoracion: null });
  }

  try {
    return Response.json({ valoracion: await valorarConIa(peticion.data.mensajes, peticion.data.perfil) });
  } catch (error) {
    console.error("Valoración con IA:", error);
    return Response.json({ valoracion: null });
  }
}
