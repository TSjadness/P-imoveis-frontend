/** Erro de "não encontrado" compartilhado pelos provedores (mock e Supabase). */
export class NotFoundError extends Error {
  constructor(entity: string, id: string) {
    super(`${entity} "${id}" não encontrado.`);
    this.name = "NotFoundError";
  }
}
