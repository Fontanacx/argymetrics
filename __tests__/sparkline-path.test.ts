import { test } from "node:test";
import assert from "node:assert/strict";
import { buildSparklinePath } from "@/lib/utils/sparkline-path";

test("buildSparklinePath ocupa todo el recuadro, con el máximo arriba", () => {
  assert.equal(buildSparklinePath([10, 30, 20], 100, 50), "M0.0,50.0 L50.0,0.0 L100.0,25.0");
});

test("buildSparklinePath: serie constante al medio y sin datos vacía", () => {
  assert.equal(buildSparklinePath([5, 5], 100, 50), "M0.0,25.0 L100.0,25.0");
  assert.equal(buildSparklinePath([5], 100, 50), "");
  assert.equal(buildSparklinePath([], 100, 50), "");
});
