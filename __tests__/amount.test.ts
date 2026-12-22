import { test } from "node:test";
import assert from "node:assert/strict";
import { formatAmountInput, isAmountInput, parseAmountInput } from "@/lib/formatters/amount";

test("parseAmountInput interpreta miles y decimales argentinos", () => {
  const casos: [string, number][] = [
    ["", 0], [".", 0], [",", 0], ["1500", 1500], ["1.500", 1500], ["1.500.000", 1500000],
    ["1.500,50", 1500.5], ["1500,5", 1500.5], ["0,5", 0.5], ["1500,", 1500],
    ["1.5", 1.5], ["1500.50", 1500.5], ["0.500", 0.5], ["1.500.0", 15000],
  ];
  for (const [texto, esperado] of casos) assert.equal(parseAmountInput(texto), esperado, texto);
});

test("isAmountInput rechaza letras y más de una coma", () => {
  for (const texto of ["abc", "1,5,0", "1,500.50", "-5"]) assert.equal(isAmountInput(texto), false, texto);
});

test("formatAmountInput se puede volver a interpretar sin perder valores chicos", () => {
  assert.equal(formatAmountInput(0), "");
  assert.equal(formatAmountInput(1500), "1500");
  assert.equal(formatAmountInput(1500.5), "1500,5");
  assert.equal(formatAmountInput(0.000587), "0,000587");
  for (const n of [1500, 1234567.89, 0.587]) assert.equal(parseAmountInput(formatAmountInput(n)), n);
});
