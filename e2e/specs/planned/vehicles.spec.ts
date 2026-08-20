import { test } from "../../fixtures/base";
import { stagingSkipReason } from "../../helpers/env";

const reason = () => stagingSkipReason();

test.describe("Planejado: CRUD de veículos", () => {
  test.beforeEach(() => {
    test.skip(Boolean(reason()), reason());
  });

  test("cria, torna principal e arquiva veículo QA", async () => {
    // Prompt 14: /app/veiculos com nome QA por run
  });
});
