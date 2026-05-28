import type { Car, CarDraft, PagedResult } from '../types/models';
import { request, readTotalCount } from './client';

const GARAGE_PATH = '/garage';

const jsonRequest = (method: 'POST' | 'PUT', body: CarDraft): RequestInit => ({
  method,
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(body),
});

export const getCars = async (
  page: number,
  limit: number,
): Promise<PagedResult<Car>> => {
  const params = new URLSearchParams({
    _page: String(page),
    _limit: String(limit),
  });
  const { data, headers } = await request<Car[]>(
    `${GARAGE_PATH}?${params.toString()}`,
  );

  return { items: data, total: readTotalCount(headers) };
};

export const createCar = async (payload: CarDraft): Promise<Car> => {
  const { data } = await request<Car>(
    GARAGE_PATH,
    jsonRequest('POST', payload),
  );
  return data;
};

export const updateCar = async (
  id: number,
  payload: CarDraft,
): Promise<Car> => {
  const { data } = await request<Car>(
    `${GARAGE_PATH}/${id}`,
    jsonRequest('PUT', payload),
  );

  return data;
};

export const deleteCar = async (id: number): Promise<void> => {
  await request<void>(`${GARAGE_PATH}/${id}`, { method: 'DELETE' }, 'void');
};

export const getCar = async (id: number): Promise<Car> => {
  const { data } = await request<Car>(`${GARAGE_PATH}/${id}`);
  return data;
};
