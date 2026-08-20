/** Helpers testáveis do registro PWA (sem DOM). */

export function shouldRegisterServiceWorker(nodeEnv: string): boolean {
  return nodeEnv === "production";
}
