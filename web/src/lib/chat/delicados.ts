import { EDAD_MINIMA, PRESUPUESTO_MINIMO } from "../matching/parametros";
import type { PerfilParcial } from "./campos";

// Datos que activan el riesgo grave. Si la IA los entendió mal bloquearían a
// alguien sin motivo, así que lo que ella interpreta se confirma con botones
// antes de aplicarlo. Lo que llega de un botón se aplica directo.

export type Delicado =
  | { campo: "edad"; valor: number }
  | { campo: "presupuestoMensual"; valor: number }
  | { campo: "antecedentesAbandono"; valor: true };

export function separarDelicados(datos: PerfilParcial): {
  seguros: PerfilParcial;
  delicados: Delicado[];
} {
  const seguros = { ...datos };
  const delicados: Delicado[] = [];

  if (datos.edad !== undefined && datos.edad < EDAD_MINIMA) {
    delicados.push({ campo: "edad", valor: datos.edad });
    delete seguros.edad;
  }
  if (datos.presupuestoMensual !== undefined && datos.presupuestoMensual < PRESUPUESTO_MINIMO) {
    delicados.push({ campo: "presupuestoMensual", valor: datos.presupuestoMensual });
    delete seguros.presupuestoMensual;
  }
  if (datos.antecedentesAbandono === true) {
    delicados.push({ campo: "antecedentesAbandono", valor: true });
    delete seguros.antecedentesAbandono;
  }
  return { seguros, delicados };
}

export function preguntaDeConfirmacion(delicado: Delicado): string {
  switch (delicado.campo) {
    case "edad":
      return `Entendí que tienes ${delicado.valor} años, ¿es así?`;
    case "presupuestoMensual":
      return `Entendí que podrías destinar unos S/ ${delicado.valor} al mes a tu mascota, ¿es así?`;
    case "antecedentesAbandono":
      return "Entendí que alguna vez una mascota tuya terminó en la calle, ¿es así?";
  }
}
