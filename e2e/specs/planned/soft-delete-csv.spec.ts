import { test } from "../../fixtures/base";
import { stagingSkipReason } from "../../helpers/env";

const reason = () => stagingSkipReason();

test.describe("Planejado: soft-delete e CSV", () => {
  test.beforeEach(() => {
    test.skip(Boolean(reason()), reason());
  });

  test("arquiva lançamento e CSV omite arquivado", async () => {
    // Prompt 14: archive_* + download CSV
  });
});
