import { contarPropias, type Burbuja, type EstadoChat } from "./almacen";
import { CAMPOS, MAX_PREGUNTAS_PROPIAS, estaCompleto, faltantes, type Campo, type PerfilParcial } from "./campos";
import { preguntaDeConfirmacion, separarDelicados, type Delicado } from "./delicados";
import type { RespuestaChat } from "./esquema";

// Cómo avanza el test con cada respuesta: funciones puras, sin React, para
// poder probarlas sin navegador.

/** Primera pregunta, abierta: una sola respuesta suele llenar varios datos. */
export const APERTURA =
  "¡Hola! Para empezar, cuéntame un poco de ti: ¿dónde y con quién vives, y cómo es un día normal para ti?";
export const CIERRE = "¡Gracias! Con lo que me contaste, estas son las mascotas que mejor encajan contigo:";
export const SIN_ENTENDER = "No logré entender tu respuesta. Elige una de estas opciones para seguir:";
export const IA_OCUPADA =
  "La IA está atendiendo a mucha gente en este momento. Mientras tanto, elige una de estas opciones:";

export function apertura(): Burbuja {
  return { autor: "asistente", texto: APERTURA };
}

/** La siguiente pregunta pendiente, o el cierre si ya están todos los datos. */
export function siguiente(perfil: PerfilParcial): Burbuja {
  const [campo] = faltantes(perfil);
  return campo
    ? { autor: "asistente", texto: CAMPOS[campo].pregunta, campo }
    : { autor: "asistente", texto: CIERRE };
}

/**
 * Datos pendientes que ya se preguntaron y la persona contestó con sus
 * palabras: la IA a veces seguía de largo sin anotarlos y al final había que
 * volver a preguntarlos. Se le pasan para que los anote de ahí.
 */
export function respuestasSinAnotar(burbujas: Burbuja[], perfil: PerfilParcial): { campo: Campo; respuesta: string }[] {
  return faltantes(perfil).flatMap((campo) => {
    const i = burbujas.findLastIndex((b) => b.autor === "asistente" && b.campo === campo);
    const respuesta = i >= 0 ? burbujas[i + 1] : undefined;
    return respuesta?.autor === "persona" ? [{ campo, respuesta: respuesta.texto }] : [];
  });
}

/** Una pregunta, o una invitación a contar («cuéntame…»). */
const INVITA = /[?¿]|cu[eé]nta(me|nos)|\bdime\b|descr[ií]beme|h[aá]blame|comp[aá]rteme/i;

/**
 * La IA no siempre lleva el test a su fin: a veces se despide antes de tiempo,
 * contesta sin preguntar nada, vuelve a preguntar algo que ya sabe o
 * profundiza sin parar. Entonces el test quedaba trabado sin resultados.
 */
function avanza(r: Extract<RespuestaChat, { modo: "ia" }>, perfil: PerfilParcial, anterior?: Burbuja): boolean {
  if (!INVITA.test(r.mensaje)) return false;
  if (r.campo) return faltantes(perfil).includes(r.campo);
  return !(r.tipo === "seguimiento" && anterior?.tipo === "seguimiento");
}

export function confirmacion(delicado: Delicado): Burbuja {
  return { autor: "asistente", texto: preguntaDeConfirmacion(delicado), confirmar: delicado };
}

/**
 * Aplica la respuesta de la API. Sin IA: si venía de un botón se sigue con la
 * próxima pregunta; si era texto libre, se vuelve a la pregunta con sus botones.
 */
export function aplicarRespuesta(e: EstadoChat, respuesta: RespuestaChat, porBoton: boolean): EstadoChat {
  if (respuesta.modo === "guion") {
    if (porBoton) return { ...e, burbujas: [...e.burbujas, siguiente(e.perfil)] };
    const [campo] = faltantes(e.perfil);
    const texto = respuesta.ocupada ? IA_OCUPADA : SIN_ENTENDER;
    return {
      ...e,
      burbujas: [...e.burbujas, { autor: "asistente", texto, campo, conOpciones: true }],
    };
  }

  // Si la IA pregunta un dato, no lo da por respondido en el mismo turno: lo
  // dedujo, y quien responde es la persona.
  const datos = { ...respuesta.datos };
  if (respuesta.campo) delete datos[respuesta.campo];

  const { seguros, delicados } = separarDelicados(datos);
  const perfil = { ...e.perfil, ...seguros };
  if (delicados.length > 0) {
    return { ...e, perfil, porConfirmar: delicados, burbujas: [...e.burbujas, confirmacion(delicados[0])] };
  }

  const sinCupo = respuesta.tipo === "propia" && contarPropias(e.burbujas) >= MAX_PREGUNTAS_PROPIAS;
  const anterior = e.burbujas.findLast((b) => b.autor === "asistente");
  // Si la IA no avanza, sigue el guion con el dato pendiente.
  const sigue: Burbuja =
    estaCompleto(perfil) || sinCupo || !avanza(respuesta, perfil, anterior)
      ? siguiente(perfil)
      : { autor: "asistente", texto: respuesta.mensaje, campo: respuesta.campo, tipo: respuesta.tipo };
  return { ...e, perfil, burbujas: [...e.burbujas, sigue] };
}

/** Respuesta a «¿es así?». Si no lo es, el dato queda pendiente y se pregunta con botones. */
export function aplicarConfirmacion(e: EstadoChat, esCorrecto: boolean): EstadoChat {
  const [actual, ...resto] = e.porConfirmar;
  if (!actual) return e;
  const perfil = esCorrecto ? ({ ...e.perfil, [actual.campo]: actual.valor } as PerfilParcial) : e.perfil;
  const sigue = resto.length > 0 ? confirmacion(resto[0]) : siguiente(perfil);
  return {
    ...e,
    perfil,
    porConfirmar: resto,
    burbujas: [...e.burbujas, { autor: "persona", texto: esCorrecto ? "Sí, es así" : "No, no es así" }, sigue],
  };
}
