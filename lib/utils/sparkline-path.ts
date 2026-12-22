/**
 * Trazo SVG de una serie, ajustado a un recuadro de `width` × `height`.
 * Devuelve `""` si no hay al menos dos valores.
 */
export function buildSparklinePath(values: number[], width: number, height: number): string {
  if (values.length < 2) return "";
  const min = Math.min(...values);
  const range = Math.max(...values) - min;
  return values
    .map((value, i) => {
      const x = (i / (values.length - 1)) * width;
      // Una serie constante se dibuja al medio.
      const y = range === 0 ? height / 2 : height - ((value - min) / range) * height;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}
