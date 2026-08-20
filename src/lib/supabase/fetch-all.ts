/** Tamanho de página alinhado ao limite padrão do PostgREST. */
export const SUPABASE_PAGE_SIZE = 1000;

/** Teto de segurança contra laço infinito em contas anômalas. */
export const SUPABASE_FETCH_HARD_CAP = 50_000;

type PageResult<T> = {
  data: T[] | null;
  error: { message: string } | null;
};

/**
 * Busca todas as páginas de uma query PostgREST (range inclusivo).
 * Evita totais/CSV silenciosamente truncados no limite de 1.000 linhas.
 */
export async function fetchAllPages<T>(
  loadPage: (from: number, to: number) => PromiseLike<PageResult<T>>,
  pageSize: number = SUPABASE_PAGE_SIZE,
): Promise<{ data: T[]; error: string | null; truncated: boolean }> {
  const all: T[] = [];
  let from = 0;

  for (;;) {
    const to = from + pageSize - 1;
    const { data, error } = await loadPage(from, to);
    if (error) {
      return { data: all, error: error.message, truncated: false };
    }

    const rows = data ?? [];
    all.push(...rows);

    if (rows.length < pageSize) {
      return { data: all, error: null, truncated: false };
    }

    from += pageSize;
    if (from >= SUPABASE_FETCH_HARD_CAP) {
      return { data: all, error: null, truncated: true };
    }
  }
}
