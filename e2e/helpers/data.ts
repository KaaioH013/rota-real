/** Nomes de dados QA únicos por execução — evita colisão entre runs. */

export function qaRunId(now = new Date()): string {
  const stamp = now.toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
  const rand = Math.random().toString(36).slice(2, 6);
  return `qa${stamp}${rand}`;
}

export function qaVehicleName(runId = qaRunId()): string {
  return `QA Veículo ${runId}`;
}

export function qaNote(runId = qaRunId()): string {
  return `QA nota ${runId}`;
}
