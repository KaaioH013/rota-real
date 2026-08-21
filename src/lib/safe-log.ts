/**
 * Logs estruturais sem PII.
 * Não registrar e-mail, senha, token, URL com query, notas nem valores financeiros.
 */

export type SafeLogFields = {
  ref: string;
  scope: string;
  message: string;
  code?: string;
};

export function createErrorRef(): string {
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `rr-${stamp}-${rand}`;
}

export function logServerError(fields: SafeLogFields): void {
  console.error(
    JSON.stringify({
      level: "error",
      ref: fields.ref,
      scope: fields.scope,
      message: fields.message,
      code: fields.code ?? null,
      at: new Date().toISOString(),
    }),
  );
}
