import type { ItemFormValues, ShoppingItem } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? '';

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = 'Something went wrong.';

    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) {
        message = body.error;
      }
    } catch {
      message = response.statusText || message;
    }

    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};

export const fetchItems = (): Promise<ShoppingItem[]> => request('/api/items');

export const createItem = (values: ItemFormValues): Promise<ShoppingItem> =>
  request('/api/items', {
    method: 'POST',
    body: JSON.stringify(values),
  });

export const updateItem = (id: number, values: ItemFormValues & { completed: boolean }): Promise<ShoppingItem> =>
  request(`/api/items/${id}`, {
    method: 'PUT',
    body: JSON.stringify(values),
  });

export const toggleItem = (id: number): Promise<ShoppingItem> =>
  request(`/api/items/${id}/toggle`, {
    method: 'PATCH',
  });

export const removeItem = (id: number): Promise<void> =>
  request(`/api/items/${id}`, {
    method: 'DELETE',
  });
