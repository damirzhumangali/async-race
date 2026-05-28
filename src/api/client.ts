const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://127.0.0.1:3000';

type ParseMode = 'json' | 'text' | 'void';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message || `Request failed with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
  }
}

const readPayload = async <T>(
  response: Response,
  parseMode: ParseMode,
): Promise<T> => {
  if (parseMode === 'void') {
    return undefined as T;
  }

  if (parseMode === 'text') {
    return (await response.text()) as T;
  }

  return (await response.json()) as T;
};

export const request = async <T>(
  path: string,
  init: RequestInit = {},
  parseMode: ParseMode = 'json',
): Promise<{ data: T; headers: Headers }> => {
  const response = await fetch(`${API_BASE_URL}${path}`, init);

  if (!response.ok) {
    const message = await response.text();
    throw new ApiError(response.status, message || response.statusText);
  }

  const data = await readPayload<T>(response, parseMode);
  return { data, headers: response.headers };
};

export const readTotalCount = (headers: Headers): number =>
  Number(headers.get('X-Total-Count') ?? 0);
