import { test } from "../../fixtures/base";
import { stagingSkipReason } from "../../helpers/env";

const reason = () => stagingSkipReason();

test.describe("Planejado: proteção de rotas autenticadas", () => {
  test.beforeEach(() => {
    test.skip(Boolean(reason()), reason());
  });

  test("usuário autenticado acessa /app e Conta", async () => {
    // Prompt 14: após login permanece em /app
  });
});
