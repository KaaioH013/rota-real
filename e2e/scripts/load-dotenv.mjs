/**
 * Lê um arquivo .env sem imprimir valores.
 */
import { readFileSync, existsSync } from "node:fs";

export function parseEnvText(text) {
  const out = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const idx = line.indexOf("=");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

export function loadEnvFile(filePath) {
  if (!existsSync(filePath)) {
    return null;
  }
  return parseEnvText(readFileSync(filePath, "utf8"));
}

export function mergeProcessEnv(filePath) {
  const parsed = loadEnvFile(filePath);
  if (!parsed) return false;
  for (const [key, value] of Object.entries(parsed)) {
    if (process.env[key] === undefined || process.env[key] === "") {
      process.env[key] = value;
    }
  }
  return true;
}
