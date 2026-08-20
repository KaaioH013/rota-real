import { describe, expect, it } from "vitest";
import {
  fetchAllPages,
  SUPABASE_PAGE_SIZE,
} from "./fetch-all";

describe("fetchAllPages", () => {
  it("agrega mais de 1000 linhas sem truncar totais", async () => {
    const total = 1005;
    const rows = Array.from({ length: total }, (_, index) => ({
      id: `r${index}`,
      amount_cents: 100,
    }));

    const result = await fetchAllPages(async (from, to) => {
      const page = rows.slice(from, to + 1);
      return { data: page, error: null };
    });

    expect(result.error).toBeNull();
    expect(result.truncated).toBe(false);
    expect(result.data).toHaveLength(total);
    expect(
      result.data.reduce((sum, row) => sum + row.amount_cents, 0),
    ).toBe(total * 100);
  });

  it("para no fim quando a última página é parcial", async () => {
    const calls: Array<[number, number]> = [];
    const result = await fetchAllPages(async (from, to) => {
      calls.push([from, to]);
      if (from === 0) {
        return {
          data: Array.from({ length: SUPABASE_PAGE_SIZE }, (_, i) => ({ i })),
          error: null,
        };
      }
      return { data: [{ i: SUPABASE_PAGE_SIZE }], error: null };
    });

    expect(calls[0]).toEqual([0, SUPABASE_PAGE_SIZE - 1]);
    expect(calls[1]).toEqual([SUPABASE_PAGE_SIZE, SUPABASE_PAGE_SIZE * 2 - 1]);
    expect(result.data).toHaveLength(SUPABASE_PAGE_SIZE + 1);
  });

  it("propaga erro da página", async () => {
    const result = await fetchAllPages(async () => ({
      data: null,
      error: { message: "boom" },
    }));
    expect(result.error).toBe("boom");
    expect(result.data).toEqual([]);
  });
});
