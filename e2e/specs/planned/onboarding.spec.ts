import { test } from "../../fixtures/base";
import { stagingSkipReason } from "../../helpers/env";

const reason = () => stagingSkipReason();

test.describe("Planejado: onboarding", () => {
  test.beforeEach(() => {
    test.skip(Boolean(reason()), reason());
  });

  test("completa onboarding mínimo do usuário A", async () => {
    // Prompt 14: nome, apps, veículo → /app
  });
});
