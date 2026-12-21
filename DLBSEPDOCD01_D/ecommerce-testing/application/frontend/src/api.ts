import type { AuthResponse, CreateOrderRequest, Order, Product } from './models';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';

async function request<T>(
  path: string,
  options: RequestInit & { authorization?: string } = {}
): Promise<T> {
  const { authorization, headers, ...requestOptions } = options;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...requestOptions,
    headers: {
      ...(requestOptions.body ? { 'Content-Type': 'application/json' } : {}),
      ...(authorization ? { Authorization: authorization } : {}),
      ...headers
    }
  });

  if (!response.ok) {
    const body = await response.json().catch(() => undefined) as { message?: string } | undefined;
    throw new Error(body?.message ?? `Anfrage fehlgeschlagen (${response.status}).`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

export const api = {
  products: () => request<Product[]>('/api/products'),
  register: (email: string, password: string) =>
    request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
  currentUser: (authorization: string) =>
    request<AuthResponse>('/api/auth/me', { authorization }),
  orders: (authorization: string) =>
    request<Order[]>('/api/orders', { authorization }),
  createOrder: (authorization: string, order: CreateOrderRequest) =>
    request<Order>('/api/orders', {
      method: 'POST',
      authorization,
      body: JSON.stringify(order)
    }),
  logout: (authorization: string) =>
    request<void>('/api/auth/logout', { method: 'POST', authorization })
};

export function basicAuthorization(email: string, password: string): string {
  return `Basic ${btoa(`${email}:${password}`)}`;
}
