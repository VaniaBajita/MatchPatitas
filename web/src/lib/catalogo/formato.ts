import type { Especie, Nivel, Tamano } from "@/lib/matching/tipos";

export const ESPECIE: Record<Especie, string> = { perro: "Perro", gato: "Gato", conejo: "Conejo" };
export const TAMANO: Record<Tamano, string> = { pequeno: "Pequeño", mediano: "Mediano", grande: "Grande" };
export const ENERGIA: Record<Nivel, string> = { bajo: "Baja", medio: "Media", alto: "Alta" };

export const SOCIABILIDAD: Record<Nivel, string> = {
  bajo: "Prefiere la calma",
  medio: "Amigable",
  alto: "Muy sociable",
};
export const APEGO: Record<Nivel, string> = {
  bajo: "Independiente",
  medio: "Le gusta estar cerca",
  alto: "Quiere estar contigo siempre",
};
export const PACIENCIA: Record<Nivel, string> = { bajo: "Poca", medio: "Media", alto: "Mucha" };

/** «1 mes», «2 meses», «1 año», «3 años». */
export function edadTexto(meses: number): string {
  if (meses < 12) return meses === 1 ? "1 mes" : `${meses} meses`;
  const anios = Math.floor(meses / 12);
  return anios === 1 ? "1 año" : `${anios} años`;
}

export type GrupoEdad = "cachorro" | "adulto" | "senior";

export const GRUPO_EDAD: Record<GrupoEdad, string> = {
  cachorro: "Cachorro (menos de 1 año)",
  adulto: "Adulto (1 a 6 años)",
  senior: "Senior (7 años o más)",
};

export function grupoEdad(meses: number): GrupoEdad {
  return meses < 12 ? "cachorro" : meses < 84 ? "adulto" : "senior";
}
