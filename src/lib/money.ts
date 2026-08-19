const DECIMAL_PATTERN = /^\d+(?:[.,]\d{1,4})?$/;

export function parseDecimalInput(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  if (!DECIMAL_PATTERN.test(trimmed)) {
    return null;
  }

  const normalized = trimmed.replace(",", ".");
  const [integerPart, fractionPart = ""] = normalized.split(".");
  const padded = (fractionPart + "0000").slice(0, 4);
  const units = Number.parseInt(integerPart ?? "0", 10);
  const fraction = Number.parseInt(padded, 10);

  if (!Number.isFinite(units) || !Number.isFinite(fraction)) {
    return null;
  }

  return (units * 10000 + fraction) / 10000;
}

export function parseBrlToCents(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(trimmed)) {
    return null;
  }
  const normalized = trimmed.replace(",", ".");
  const [integerPart, fractionPart = ""] = normalized.split(".");
  const padded = (fractionPart + "00").slice(0, 2);
  const reais = Number.parseInt(integerPart ?? "0", 10);
  const cents = Number.parseInt(padded, 10);
  if (!Number.isFinite(reais) || !Number.isFinite(cents)) {
    return null;
  }
  return reais * 100 + cents;
}

export function parseOptionalDecimal(
  value: string,
  message: string,
): { ok: true; value: number | null } | { ok: false; message: string } {
  const trimmed = value.trim();
  if (!trimmed) {
    return { ok: true, value: null };
  }

  const parsed = parseDecimalInput(trimmed);
  if (parsed === null || parsed < 0) {
    return { ok: false, message };
  }

  return { ok: true, value: parsed };
}
