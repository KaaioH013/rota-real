import { test } from "../../fixtures/base";
import { stagingSkipReason } from "../../helpers/env";

const reason = () => stagingSkipReason();

test.describe("Planejado: isolamento A/B", () => {
  test.beforeEach(() => {
    test.skip(Boolean(reason()), reason());
  });

  test("usuário B não abre jornada do usuário A", async () => {
    // Prompt 14: URL /app/historico/[id] de A → notFound/redirect para B
  });
});
