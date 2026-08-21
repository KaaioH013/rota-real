import { describe, expect, it } from "vitest";
import {
  parseThemePreference,
  readStoredThemePreference,
  resolveTheme,
  THEME_BOOTSTRAP_SCRIPT,
  THEME_STORAGE_KEY,
  writeStoredThemePreference,
} from "./theme";

describe("theme", () => {
  it("resolve Sistema/Claro/Escuro", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
  });

  it("parseia preferência inválida como system", () => {
    expect(parseThemePreference(null)).toBe("system");
    expect(parseThemePreference("neon")).toBe("system");
    expect(parseThemePreference("dark")).toBe("dark");
  });

  it("persiste e lê localStorage; fallback sem storage", () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    };
    expect(writeStoredThemePreference(storage, "dark")).toBe(true);
    expect(store.get(THEME_STORAGE_KEY)).toBe("dark");
    expect(readStoredThemePreference(storage)).toBe("dark");
    expect(readStoredThemePreference(null)).toBe("system");
    expect(
      writeStoredThemePreference(
        {
          setItem: () => {
            throw new Error("quota");
          },
        },
        "light",
      ),
    ).toBe(false);
  });

  it("bootstrap script referencia a chave e data-theme", () => {
    expect(THEME_BOOTSTRAP_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_BOOTSTRAP_SCRIPT).toContain("data-theme");
    expect(THEME_BOOTSTRAP_SCRIPT).toContain("prefers-color-scheme");
  });
});
