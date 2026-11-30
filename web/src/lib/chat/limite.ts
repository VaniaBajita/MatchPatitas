// Tope de consultas a la IA por visitante, para que nadie agote la cuota
// gratuita de Gemini. Vive en la memoria del servidor: en Vercel cada instancia
// lleva su propia cuenta, así que frena el abuso básico; con Supabase pasará a
// una tabla y quedará firme.

const VENTANA_MS = 60 * 60 * 1000;
// Un test gasta unas 15 consultas; en la exposición varias personas comparten
// el mismo wifi y salen con la misma IP.
const POR_HORA = Number(process.env.IA_LIMITE_POR_HORA) || 120;
/** Por encima de esta cantidad de visitantes se limpian los que ya no cuentan. */
const MAX_CLAVES = 5000;

const usos = new Map<string, number[]>();

export function ipDe(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

/** Registra una consulta y dice si estaba dentro del tope de la última hora. */
export function consumirIa(clave: string, ahora = Date.now()): boolean {
  const recientes = (usos.get(clave) ?? []).filter((t) => ahora - t < VENTANA_MS);
  const permitida = recientes.length < POR_HORA;
  if (permitida) recientes.push(ahora);
  usos.set(clave, recientes);

  if (usos.size > MAX_CLAVES) {
    for (const [otra, tiempos] of usos) {
      if (tiempos.every((t) => ahora - t >= VENTANA_MS)) usos.delete(otra);
    }
  }
  return permitida;
}
