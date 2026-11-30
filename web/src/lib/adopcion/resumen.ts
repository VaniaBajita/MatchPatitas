import type { PerfilAdoptante } from "@/lib/matching/tipos";

// Lo que el test ya sabe. Lo ven quien postula y el albergue, así que los
// textos no le hablan a nadie en particular.

const VIVIENDA = { departamento: "Departamento", casa_sin_patio: "Casa sin patio", casa_con_patio: "Casa con patio" };
const ACTIVIDAD = { bajo: "Menos de 30 minutos", medio: "30 a 60 minutos", alto: "Más de una hora" };
const EXPERIENCIA = { ninguna: "Primera vez", alguna: "Mascotas en la familia", mucha: "Mascotas propias" };
const NINOS = { no: "No", menores_de_6: "Sí, menores de 6 años", mayores_de_6: "Sí, de 6 años o más" };

export function resumenDelTest(p: PerfilAdoptante): [string, string][] {
  return [
    ["Vivienda", VIVIENDA[p.vivienda]],
    ["Horas sin compañía al día", `${p.horasSola} h`],
    ["Tiempo para paseos o juego", ACTIVIDAD[p.tiempoActividad]],
    ["Experiencia", EXPERIENCIA[p.experiencia]],
    ["Niños en casa", NINOS[p.ninos]],
    ["Presupuesto mensual", `S/ ${p.presupuestoMensual}`],
  ];
}
