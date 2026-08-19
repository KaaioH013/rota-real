import { describe, expect, it } from "vitest";
import { ownsResource } from "./access";

describe("ownsResource", () => {
  it("permite o dono e bloqueia outro usuário", () => {
    expect(ownsResource("user-a", "user-a")).toBe(true);
    expect(ownsResource("user-a", "user-b")).toBe(false);
  });
});
