/** Canal oficial público de suporte e privacidade do Rota Real. */
export const SUPPORT_EMAIL = "suporte@csaanalytics.com.br";

export function supportMailto(subject?: string, body?: string): string {
  const params = new URLSearchParams();
  if (subject?.trim()) {
    params.set("subject", subject.trim());
  }
  if (body?.trim()) {
    params.set("body", body.trim());
  }
  const query = params.toString();
  return query
    ? `mailto:${SUPPORT_EMAIL}?${query}`
    : `mailto:${SUPPORT_EMAIL}`;
}

export function accountDeletionMailto(): string {
  return supportMailto(
    "Solicitação de exclusão de conta — Rota Real",
    [
      "Olá,",
      "",
      "Solicito a exclusão da minha conta no Rota Real.",
      "Estou enviando este pedido a partir do e-mail cadastrado na conta.",
      "",
      "Já exportei (ou vou exportar) meus dados pela tela Conta, se precisar de uma cópia.",
      "",
      "Obrigado.",
    ].join("\n"),
  );
}
