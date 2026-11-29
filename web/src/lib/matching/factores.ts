import { MESES_CACHORRO } from "./parametros";
import type {
  Convivencia,
  Especie,
  Experiencia,
  FactorId,
  Mascota,
  Nivel,
  PerfilAdoptante,
  Puntaje,
} from "./tipos";

const NIVEL: Record<Nivel, number> = { bajo: 0, medio: 1, alto: 2 };
const EXPERIENCIA: Record<Experiencia, number> = { ninguna: 0, alguna: 1, mucha: 2 };
const CONVIVENCIA: Record<Convivencia, Puntaje> = { si: 1, desconocido: 0.5, no: 0 };

/** 1 si alcanza, 0.5 si falta un escalón, 0 si faltan dos. */
function porEscalones(disponible: number, necesario: number): Puntaje {
  const falta = necesario - disponible;
  return falta <= 0 ? 1 : falta === 1 ? 0.5 : 0;
}

/** De 0 a 2. Gatos y conejos se adaptan a cualquier vivienda; en perros pesan tamaño y energía. */
function espacioQueNecesita(m: Mascota): number {
  if (m.especie !== "perro") return 0;
  const porTamano = { pequeno: 0, mediano: 1, grande: 2 }[m.tamanoAdulto];
  return Math.min(2, porTamano + (m.energia === "alto" ? 1 : 0));
}

/** De 0 a 2, según el tipo de vivienda corregido por su tamaño. */
function espacioDelHogar(p: PerfilAdoptante): number {
  const porVivienda = { departamento: 0, casa_sin_patio: 1, casa_con_patio: 2 }[p.vivienda];
  const porEspacio = { pequeno: -1, mediano: 0, amplio: 1 }[p.espacio];
  return Math.max(0, Math.min(2, porVivienda + porEspacio));
}

/** 0 si la energía de la mascota es justo el ritmo de la persona; sirve para desempatar. */
export function distanciaDeRitmo(p: PerfilAdoptante, m: Mascota): number {
  return Math.abs(NIVEL[p.tiempoActividad] - NIVEL[m.energia]);
}

export function experienciaRequerida(m: Mascota): number {
  if (m.requiereExperiencia) return 2;
  return m.edadMeses < MESES_CACHORRO ? 1 : 0;
}

export function puntajeNinos(p: PerfilAdoptante, m: Mascota): Puntaje {
  if (p.ninos === "no" || m.aptaNinos === "si") return 1;
  if (m.aptaNinos === "desconocido") return 0.5;
  return m.aptaNinos === "mayores_de_6" && p.ninos === "mayores_de_6" ? 1 : 0;
}

export function puntajeConviveCon(m: Mascota, especie: Especie): Puntaje {
  return CONVIVENCIA[m.conviveCon[especie]];
}

export const PUNTAJES: Record<FactorId, (p: PerfilAdoptante, m: Mascota) => Puntaje> = {
  espacio: (p, m) => porEscalones(espacioDelHogar(p), espacioQueNecesita(m)),
  tiempo: (p, m) =>
    p.horasSola <= m.horasSolaMax ? 1 : p.horasSola <= m.horasSolaMax + 2 ? 0.5 : 0,
  energia: (p, m) => porEscalones(NIVEL[p.tiempoActividad], NIVEL[m.energia]),
  experiencia: (p, m) => porEscalones(EXPERIENCIA[p.experiencia], experienciaRequerida(m)),
  // Cuenta lo peor: con niños y otras mascotas, manda la convivencia más difícil.
  convivencia: (p, m) =>
    Math.min(
      puntajeNinos(p, m),
      ...p.otrasMascotas.map((especie) => puntajeConviveCon(m, especie)),
    ) as Puntaje,
  presupuesto: (p, m) =>
    p.presupuestoMensual >= m.costoMensual
      ? 1
      : p.presupuestoMensual >= m.costoMensual * 0.8
        ? 0.5
        : 0,
};
