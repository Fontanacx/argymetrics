import { test } from "node:test";
import assert from "node:assert/strict";
import { getRiesgoLevel } from "@/lib/utils/riesgo";

test("getRiesgoLevel: hasta 500 bajo, 500 a 900 moderado, más de 900 alto", () => {
  assert.equal(getRiesgoLevel(499), "bajo");
  assert.equal(getRiesgoLevel(500), "moderado");
  assert.equal(getRiesgoLevel(900), "moderado");
  assert.equal(getRiesgoLevel(901), "alto");
});
