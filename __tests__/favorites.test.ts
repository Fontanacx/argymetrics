import { test } from "node:test";
import assert from "node:assert/strict";
import { parseFavorites, toggleFavorite } from "@/lib/utils/favorites";

test("parseFavorites tolera cualquier contenido guardado", () => {
  assert.deepEqual(parseFavorites('["dolar/blue","riesgo-pais"]'), ["dolar/blue", "riesgo-pais"]);
  assert.deepEqual(parseFavorites('["dolar/blue","dolar/blue",3,null]'), ["dolar/blue"]);
  for (const raw of [null, "", "[", "{}", "null", '"dolar/blue"']) assert.deepEqual(parseFavorites(raw), [], String(raw));
});

test("toggleFavorite agrega al final y quita sin alterar el orden", () => {
  assert.deepEqual(toggleFavorite(["a", "b"], "c"), ["a", "b", "c"]);
  assert.deepEqual(toggleFavorite(["a", "b", "c"], "b"), ["a", "c"]);
});
