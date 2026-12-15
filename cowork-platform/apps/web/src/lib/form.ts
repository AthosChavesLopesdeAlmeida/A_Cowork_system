// apps/web/src/lib/form.ts
type Issue = { path: PropertyKey[]; code: string; message: string };

// Mensagens por campo e por tipo de erro do Zod: { email: { invalid_format: '...' } }
export type FieldMessages = Record<string, Partial<Record<string, string>>>;

// Converte os erros do Zod em { campo: 'mensagem em português' }, um por campo
export function translateIssues(
  issues: readonly Issue[],
  messages: FieldMessages,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const field = String(issue.path[0] ?? '');
    if (!field || errors[field]) continue;
    errors[field] = messages[field]?.[issue.code] ?? 'Valor inválido.';
  }
  return errors;
}