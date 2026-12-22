export type RiesgoLevel = "bajo" | "moderado" | "alto";

/**
 * Nivel del riesgo país, criterio único de toda la app: hasta 500 puntos es
 * bajo, de 500 a 900 moderado y más de 900 alto.
 */
export function getRiesgoLevel(puntos: number): RiesgoLevel {
  if (puntos > 900) return "alto";
  return puntos >= 500 ? "moderado" : "bajo";
}
