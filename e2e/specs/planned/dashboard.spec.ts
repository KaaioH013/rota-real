import { test } from "../../fixtures/base";
import { stagingSkipReason } from "../../helpers/env";

const reason = () => stagingSkipReason();

test.describe("Planejado: dashboard filtros e drill-down", () => {
  test.beforeEach(() => {
    test.skip(Boolean(reason()), reason());
  });

  test("filtros e /app/detalhe preservam query params", async () => {
    // Prompt 14: período, veículo, plataforma, métricas
  });
});
