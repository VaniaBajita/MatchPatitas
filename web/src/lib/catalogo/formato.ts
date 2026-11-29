import type { Especie, Nivel, Tamano } from "@/lib/matching/tipos";

export const ESPECIE: Record<Especie, string> = { perro: "Perro", gato: "Gato", conejo: "Conejo" };
export const TAMANO: Record<Tamano, string> = { pequeno: "Pequeño", mediano: "Mediano", grande: "Grande" };
export const ENERGIA: Record<Nivel, string> = { bajo: "Baja", medio: "Media", alto: "Alta" };

/** «1 mes», «2 meses», «1 año», «3 años». */
export function edadTexto(meses: number): string {
  if (meses < 12) return meses === 1 ? "1 mes" : `${meses} meses`;
  const anios = Math.floor(meses / 12);
  return anios === 1 ? "1 año" : `${anios} años`;
}
