import { describe, expect, it } from "vitest";
import { parseDecimalInput } from "./money";

describe("parseDecimalInput", () => {
  it("aceita vírgula brasileira", () => {
    expect(parseDecimalInput("6,50")).toBe(6.5);
    expect(parseDecimalInput("0,15")).toBe(0.15);
  });

  it("rejeita texto inválido", () => {
    expect(parseDecimalInput("abc")).toBeNull();
    expect(parseDecimalInput("")).toBeNull();
  });
});
