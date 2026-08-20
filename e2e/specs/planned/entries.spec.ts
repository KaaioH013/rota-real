import { test } from "../../fixtures/base";
import { stagingSkipReason } from "../../helpers/env";

const reason = () => stagingSkipReason();

test.describe("Planejado: receita e despesa", () => {
  test.beforeEach(() => {
    test.skip(Boolean(reason()), reason());
  });

  test("lança receita e despesa na jornada", async () => {
    // Prompt 14: /app/lancar com valores em centavos
  });
});
