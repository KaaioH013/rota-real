import { test } from "../../fixtures/base";
import { stagingSkipReason } from "../../helpers/env";

const reason = () => stagingSkipReason();

test.describe("Planejado: login e logout", () => {
  test.beforeEach(() => {
    test.skip(Boolean(reason()), reason());
  });

  test("login e logout com usuário A", async () => {
    // Prompt 14: loginAs + logoutFromAccount
  });
});
