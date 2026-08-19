import { describe, expect, it } from "vitest";
import { assertSingleOpenJourney, canStartJourney } from "./rules";

describe("jornadas abertas", () => {
  it("bloqueia segunda jornada simultânea", () => {
    expect(canStartJourney(0)).toBe(true);
    expect(canStartJourney(1)).toBe(false);
    expect(assertSingleOpenJourney(1)).toBe(true);
    expect(assertSingleOpenJourney(2)).toBe(false);
  });
});
