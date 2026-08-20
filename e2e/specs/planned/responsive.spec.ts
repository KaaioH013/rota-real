import { test } from "../../fixtures/base";
import { stagingSkipReason } from "../../helpers/env";

const reason = () => stagingSkipReason();

test.describe("Planejado: responsividade mobile", () => {
  test.beforeEach(() => {
    test.skip(Boolean(reason()), reason());
  });

  test("lucro e CTAs usáveis em 360x800", async () => {
    // Prompt 14: viewport mobile + alvos de toque
  });
});
