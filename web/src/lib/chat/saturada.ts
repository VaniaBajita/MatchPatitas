import { APICallError } from "ai";

/**
 * El nivel gratuito de Gemini permite pocas consultas por minuto (15 para
 * Flash-Lite, compartidas por todo el proyecto). Pasado ese tope responde 429:
 * no es un error del test, la IA está ocupada y conviene reintentar luego.
 */
export function iaSaturada(error: unknown): boolean {
  return APICallError.isInstance(error) && error.statusCode === 429;
}
