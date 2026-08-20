import { test } from "../../fixtures/base";
import { stagingSkipReason } from "../../helpers/env";

const reason = () => stagingSkipReason();

test.describe("Planejado: jornada Uber + 99", () => {
  test.beforeEach(() => {
    test.skip(Boolean(reason()), reason());
  });

  test("inicia e encerra jornada com Uber e 99", async () => {
    // Prompt 14: start_journey multi-plataforma + end
  });
});
