export type Profile = {
  id: string;
  email: string;
  role: 'TENANT' | 'LANDLORD' | 'ADMIN';
  firstName: string;
  lastName: string;
  phone: string | null;
  avatarUrl: string | null;
  bio: string | null;
};

export type Property = {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  city: string;
  address: string;
  dailyPriceCents: number;
};

export type PropertyPage = { items: Property[]; totalElements: number; totalPages: number };
export type Balance = { balanceCents: number; currency: string };
export type Rental = {
  id: string;
  propertyId: string;
  ownerId: string;
  tenantId: string;
  startDate: string;
  endDate: string;
  dailyPriceCents: number;
  totalCents: number;
  status: 'RESERVED' | 'PAYMENT_PENDING' | 'PAID' | 'CANCELLED';
  paymentStatus: 'NOT_REQUESTED' | 'PENDING' | 'FAILED' | 'PAID';
};

type RequestOptions = {
  token?: string | null;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: object;
  idempotencyKey?: string;
  signal?: AbortSignal;
};

export class ApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

const errors: Record<number, string> = {
  400: 'Проверьте введённые данные.',
  401: 'Войдите в аккаунт, чтобы продолжить.',
  403: 'У вас нет доступа к этому действию.',
  404: 'Запись не найдена.',
  409: 'Действие недоступно в текущем состоянии.',
  429: 'Слишком много запросов. Попробуйте позже.',
  502: 'Сервис временно недоступен. Попробуйте ещё раз.',
  503: 'Сервис временно недоступен. Попробуйте ещё раз.',
};

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, method = 'GET', body, idempotencyKey, signal } = options;
  const headers = new Headers({ Accept: 'application/json' });
  if (token) headers.set('Authorization', 'Bearer ' + token);
  if (body) headers.set('Content-Type', 'application/json');
  if (idempotencyKey) headers.set('Idempotency-Key', idempotencyKey);
  let response: Response;
  try {
    response = await fetch('/api' + path, { method, headers, body: JSON.stringify(body), signal });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('Не удалось связаться с сервером. Проверьте соединение и повторите попытку.');
  }

  if (!response.ok) {
    if (response.status === 401 && token && sessionStorage.getItem('accessToken') === token) {
      sessionStorage.removeItem('accessToken');
      window.dispatchEvent(new Event('session-expired'));
    }
    throw new ApiError(response.status, errors[response.status] || 'Не удалось выполнить запрос. Попробуйте ещё раз.');
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}
