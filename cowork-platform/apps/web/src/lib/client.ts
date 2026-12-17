const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001';

export type FieldError = { path: string; message: string };

export class ApiError extends Error {
  readonly status: number; // 0 = não houve resposta (API fora do ar, CORS, rede)
  readonly body: unknown;
  readonly fieldErrors: FieldError[];

  constructor(status: number, message: string, body: unknown = null, fieldErrors: FieldError[] = []) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
    this.fieldErrors = fieldErrors;
  }
}

type RequestOptions = {
  // Login e register esperam um 401 como resposta normal, sem redirecionar
  skipAuthRedirect?: boolean;
  headers?: HeadersInit;
  signal?: AbortSignal;
};

const ownMutations = new Set<string>();

function rememberMutation(id: string) {
  ownMutations.add(id);
  window.setTimeout(() => ownMutations.delete(id), 60_000); // o eco chega em milissegundos
}

// true se o evento foi causado por uma requisição desta aba
export function isOwnMutation(id: string | null | undefined): boolean {
  return id != null && ownMutations.has(id);
}

function toApiError(status: number, body: unknown): ApiError {
  const data = (body && typeof body === 'object' ? body : {}) as { message?: unknown; errors?: unknown };
  const message = Array.isArray(data.message)
    ? data.message.join(', ')
    : typeof data.message === 'string'
      ? data.message
      : `Erro ${status}`;
  const fieldErrors = Array.isArray(data.errors) ? (data.errors as FieldError[]) : [];
  return new ApiError(status, message, body, fieldErrors);
}

function redirectToLogin() {
  if (typeof window === 'undefined') return;
  const { pathname } = window.location;
  if (pathname === '/login' || pathname === '/register') return; // evita laço de redirecionamento
  window.location.assign('/login');
}

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  options: RequestOptions = {},
): Promise<T> {
  const headers = new Headers(options.headers);

  if (method !== 'GET') {
    const mutationId = crypto.randomUUID();
    headers.set('X-Mutation-Id', mutationId);
    rememberMutation(mutationId);
  }

  if (body !== undefined) headers.set('Content-Type', 'application/json');

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: 'include', // envia e recebe o cookie de sessão entre origens diferentes
      signal: options.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new ApiError(0, 'Could not reach the server');
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && !options.skipAuthRedirect) redirectToLogin();
    throw toApiError(response.status, data);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, undefined, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('POST', path, body, options),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('PATCH', path, body, options),
  delete: <T = void>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('DELETE', path, body, options),
};

// Mensagem pronta para mostrar ao usuário
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 0) return 'Não foi possível conectar ao servidor.';
    if (error.status === 429) return 'Muitas tentativas. Aguarde um instante e tente de novo.';
    if (error.status >= 500) return 'Erro inesperado no servidor.';
    return error.message;
  }
  return 'Algo deu errado.';
}

// Erros de validação por campo, para mostrar embaixo de cada input: { email: '...', password: '...' }
export function getFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) return {};
  return Object.fromEntries(error.fieldErrors.map((e) => [e.path, e.message]));
}