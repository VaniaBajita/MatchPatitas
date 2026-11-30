// Tipos del motor de matching. El perfil lo arma el chat; la mascota, el albergue.

export type Especie = "perro" | "gato" | "conejo";
export type Tamano = "pequeno" | "mediano" | "grande";
export type GrupoEdad = "cachorro" | "adulto" | "senior";
/** Energía de la mascota, o tiempo diario que el adoptante tiene para ella. */
export type Nivel = "bajo" | "medio" | "alto";
export type Vivienda = "departamento" | "casa_sin_patio" | "casa_con_patio";
export type Espacio = "pequeno" | "mediano" | "amplio";
export type Experiencia = "ninguna" | "alguna" | "mucha";
export type Convivencia = "si" | "no" | "desconocido";

/**
 * Rasgos de personalidad, tomados de PawsLikeMe (confianza, independencia y
 * enfoque; la energía ya es un factor aparte).
 */
export interface Personalidad {
  /** Persona: bajo prefiere planes tranquilos, alto es muy social. Mascota: bajo es tímida, alto es sociable. */
  sociabilidad: Nivel;
  /** Persona: cuánta compañía quiere de la mascota. Mascota: bajo es independiente, alto es muy apegada. */
  apego: Nivel;
  /** Persona: la paciencia que tiene para enseñar. Mascota: la que necesita. */
  paciencia: Nivel;
}

export interface PerfilAdoptante extends Personalidad {
  edad: number;
  vivienda: Vivienda;
  espacio: Espacio;
  permiteMascotas: "si" | "no" | "no_sabe";
  /** Horas al día que la mascota pasaría sin nadie en casa. */
  horasSola: number;
  /** Tiempo diario para paseos o juego: bajo < 30 min, medio 30–60, alto > 60. */
  tiempoActividad: Nivel;
  experiencia: Experiencia;
  ninos: "no" | "menores_de_6" | "mayores_de_6";
  otrasMascotas: Especie[];
  alergias: Especie[];
  /** Soles al mes que puede destinar a la mascota. */
  presupuestoMensual: number;
  antecedentesAbandono: boolean;
  // Preferencias: suman puntos, pero no esconden mascotas. Vacío: le da igual.
  especiesBuscadas: Especie[];
  tamanosBuscados: Tamano[];
  edadesBuscadas: GrupoEdad[];
}

export interface Mascota {
  id: string;
  nombre: string;
  especie: Especie;
  sexo: "macho" | "hembra";
  edadMeses: number;
  tamanoAdulto: Tamano;
  energia: Nivel;
  /** Horas seguidas que tolera sin compañía. */
  horasSolaMax: number;
  aptaNinos: "si" | "mayores_de_6" | "no" | "desconocido";
  conviveCon: Record<Especie, Convivencia>;
  requiereExperiencia: boolean;
  /** Soles al mes: alimento, vacunas y desparasitación. */
  costoMensual: number;
  personalidad: Personalidad;
  debesSaber?: string;
}

export type FactorId =
  | "espacio"
  | "tiempo"
  | "energia"
  | "experiencia"
  | "convivencia"
  | "presupuesto"
  | "personalidad"
  | "preferencias";

/** De 0 (no encaja) a 1 (encaja por completo). */
export type Puntaje = number;

export interface Factor {
  id: FactorId;
  peso: number;
  puntaje: Puntaje;
}

export type MotivoGrave = "menor_de_edad" | "presupuesto_insuficiente" | "antecedentes";
export type MotivoModerado = "vivienda_no_permite" | "mucho_tiempo_sola" | "presupuesto_ajustado";

export interface Riesgo {
  nivel: "ninguno" | "moderado" | "grave";
  graves: MotivoGrave[];
  moderados: MotivoModerado[];
  /** Puntos que se restan a cada match. */
  penalizacion: number;
}

export interface Razon {
  factor: FactorId;
  texto: string;
}

export interface ResultadoMatch<M extends Mascota = Mascota> {
  mascota: M;
  porcentaje: number;
  buenMatch: boolean;
  factores: Factor[];
  /** Hasta tres, de los factores que encajan. */
  razones: Razon[];
  debesSaber: string | null;
}

/** Solo la alergia esconde una mascota: las preferencias solo restan puntos. */
export interface Exclusion<M extends Mascota = Mascota> {
  mascota: M;
  motivo: "alergia";
}

export interface Ranking<M extends Mascota = Mascota> {
  riesgo: Riesgo;
  resultados: ResultadoMatch<M>[];
  excluidas: Exclusion<M>[];
  hayBuenMatch: boolean;
}
