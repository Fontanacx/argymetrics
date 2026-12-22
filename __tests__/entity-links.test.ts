import { test } from "node:test";
import assert from "node:assert/strict";
import { BANK_NAMES } from "@/lib/constants/banks";
import { getDepositLink, getEntityLink } from "@/lib/constants/entity-links";

test("los enlaces son https y no llevan códigos de referido", () => {
  const names = [...Object.values(BANK_NAMES), "Balanz", "Fiwind", "Ualá", "Cocos", "Nexo", "Plus", "Lemon Cash", "Ripio"];
  for (const name of names) {
    for (const link of [getEntityLink(name), getDepositLink(name)]) {
      if (!link) continue;
      const url = new URL(link);
      assert.equal(url.protocol, "https:", name);
      assert.equal(url.search, "", name);
    }
  }
});

test("todos los bancos con tasa tienen enlace, salvo el que no se pudo verificar", () => {
  const missing = [...new Set(Object.values(BANK_NAMES))].filter((name) => !getDepositLink(name));
  assert.deepEqual(missing, ["Banco Dino"]);
});

test("el enlace de plazo fijo tiene prioridad y una entidad desconocida no enlaza", () => {
  assert.match(getDepositLink("Ualá") ?? "", /plazo-fijo$/);
  assert.match(getEntityLink("Ualá") ?? "", /dolares$/);
  assert.equal(getEntityLink("Entidad nueva"), undefined);
});
