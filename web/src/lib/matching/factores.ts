import { MESES_CACHORRO } from "./parametros";
import type {
  Convivencia,
  Especie,
  Experiencia,
  FactorId,
  GrupoEdad,
  Mascota,
  Nivel,
  PerfilAdoptante,
  Puntaje,
  Tamano,
} from "./tipos";

export const NIVEL: Record<Nivel, number> = { bajo: 0, medio: 1, alto: 2 };
const EXPERIENCIA: Record<Experiencia, number> = { ninguna: 0, alguna: 1, mucha: 2 };
const CONVIVENCIA: Record<Convivencia, Puntaje> = { si: 1, desconocido: 0.5, no: 0 };
const TAMANO: Record<Tamano, number> = { pequeno: 0, mediano: 1, grande: 2 };

/**
 * Energía según la diferencia entre el tiempo de la persona y la energía de la
 * mascota. Que falte tiempo pesa más; que sobre también resta: un deportista
 * con una perrita senior y dormilona no encaja del todo.
 */
const ENERGIA_POR_DIFERENCIA: Record<number, Puntaje> = { [-2]: 0, [-1]: 0.4, 0: 1, 1: 0.7, 2: 0.25 };
/** Personalidad según la suma de diferencias en sus tres rasgos. */
const PERSONALIDAD_POR_DIFERENCIA = [1, 0.8, 0.55, 0.3];
/** Dentro de las preferencias, la especie pesa más que el tamaño y la edad. */
const PESO_PREFERENCIA = { especie: 0.6, tamano: 0.2, edad: 0.2 };

export function grupoEdad(meses: number): GrupoEdad {
  return meses < 12 ? "cachorro" : meses < 84 ? "adulto" : "senior";
}

/** 1 si alcanza, 0.5 si falta un escalón, 0 si faltan dos. */
function porEscalones(disponible: number, necesario: number): Puntaje {
  const falta = necesario - disponible;
  return falta <= 0 ? 1 : falta === 1 ? 0.5 : 0;
}

/** De 0 a 2. Gatos y conejos se adaptan a cualquier vivienda; en perros pesan tamaño y energía. */
function espacioQueNecesita(m: Mascota): number {
  if (m.especie !== "perro") return 0;
  return Math.min(2, TAMANO[m.tamanoAdulto] + (m.energia === "alto" ? 1 : 0));
}

/** De 0 a 2, según el tipo de vivienda corregido por su tamaño. */
function espacioDelHogar(p: PerfilAdoptante): number {
  const porVivienda = { departamento: 0, casa_sin_patio: 1, casa_con_patio: 2 }[p.vivienda];
  const porEspacio = { pequeno: -1, mediano: 0, amplio: 1 }[p.espacio];
  return Math.max(0, Math.min(2, porVivienda + porEspacio));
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

/** Positivo: la persona tiene más tiempo del que la mascota necesita. */
export function diferenciaDeEnergia(p: PerfilAdoptante, m: Mascota): number {
  return NIVEL[p.tiempoActividad] - NIVEL[m.energia];
}

/** 0 si la energía de la mascota es justo el ritmo de la persona; sirve para desempatar. */
export function distanciaDeRitmo(p: PerfilAdoptante, m: Mascota): number {
  return Math.abs(diferenciaDeEnergia(p, m));
}

/**
 * Cuánto se aleja la mascota de la persona en cada rasgo. Sociabilidad y apego
 * cuentan en ambos sentidos; en paciencia solo cuenta que la persona tenga menos
 * de la que la mascota necesita.
 */
export function diferenciasDePersonalidad(p: PerfilAdoptante, m: Mascota) {
  return {
    sociabilidad: Math.abs(NIVEL[p.sociabilidad] - NIVEL[m.personalidad.sociabilidad]),
    apego: Math.abs(NIVEL[p.apego] - NIVEL[m.personalidad.apego]),
    paciencia: Math.max(0, NIVEL[m.personalidad.paciencia] - NIVEL[p.paciencia]),
  };
}

/** Cuánto coincide la mascota con lo que la persona imaginaba; lo no dicho cuenta como coincidencia. */
export function coincidencias(p: PerfilAdoptante, m: Mascota) {
  const distanciaTamano = Math.min(...p.tamanosBuscados.map((t) => Math.abs(TAMANO[t] - TAMANO[m.tamanoAdulto])));
  return {
    especie: p.especiesBuscadas.length === 0 || p.especiesBuscadas.includes(m.especie) ? 1 : 0,
    tamano: p.tamanosBuscados.length === 0 ? 1 : ([1, 0.5, 0][distanciaTamano] ?? 0),
    edad: p.edadesBuscadas.length === 0 || p.edadesBuscadas.includes(grupoEdad(m.edadMeses)) ? 1 : 0,
  };
}

export const PUNTAJES: Record<FactorId, (p: PerfilAdoptante, m: Mascota) => Puntaje> = {
  espacio: (p, m) => porEscalones(espacioDelHogar(p), espacioQueNecesita(m)),
  // Cada hora de más resta un cuarto: 2 horas de más, la mitad; 4 o más, nada.
  tiempo: (p, m) => Math.max(0, Math.min(1, 1 - (p.horasSola - m.horasSolaMax) / 4)),
  energia: (p, m) => ENERGIA_POR_DIFERENCIA[diferenciaDeEnergia(p, m)],
  experiencia: (p, m) => porEscalones(EXPERIENCIA[p.experiencia], experienciaRequerida(m)),
  // Cuenta lo peor: con niños y otras mascotas, manda la convivencia más difícil.
  convivencia: (p, m) =>
    Math.min(
      puntajeNinos(p, m),
      ...p.otrasMascotas.map((especie) => puntajeConviveCon(m, especie)),
    ),
  // Con margen para imprevistos (20 % más que su costo) encaja por completo.
  presupuesto: (p, m) => {
    const proporcion = p.presupuestoMensual / m.costoMensual;
    return proporcion >= 1.2 ? 1 : proporcion >= 1 ? 0.8 : proporcion >= 0.8 ? 0.4 : 0;
  },
  personalidad: (p, m) => {
    const d = diferenciasDePersonalidad(p, m);
    return PERSONALIDAD_POR_DIFERENCIA[d.sociabilidad + d.apego + d.paciencia] ?? 0;
  },
  preferencias: (p, m) => {
    const c = coincidencias(p, m);
    const suma =
      c.especie * PESO_PREFERENCIA.especie +
      c.tamano * PESO_PREFERENCIA.tamano +
      c.edad * PESO_PREFERENCIA.edad;
    // Sin el redondeo, 0.6 + 0.2 + … puede quedar a una milésima de un umbral.
    return Math.round(suma * 100) / 100;
  },
};
