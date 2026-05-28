import type {
  PagedResult,
  SortOrder,
  Winner,
  WinnerSortField,
} from '../types/models';
import { request, readTotalCount } from './client';

const WINNERS_PATH = '/winners';

interface WinnersQuery {
  page: number;
  limit: number;
  sort: WinnerSortField;
  order: SortOrder;
}

const winnersRequest = (
  method: 'POST' | 'PUT',
  body: Partial<Winner>,
): RequestInit => ({
  method,
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(body),
});

export const getWinners = async ({
  page,
  limit,
  sort,
  order,
}: WinnersQuery): Promise<PagedResult<Winner>> => {
  const params = new URLSearchParams({
    _page: String(page),
    _limit: String(limit),
    _sort: sort,
    _order: order,
  });
  const { data, headers } = await request<Winner[]>(
    `${WINNERS_PATH}?${params.toString()}`,
  );

  return { items: data, total: readTotalCount(headers) };
};

export const getWinner = async (id: number): Promise<Winner> => {
  const { data } = await request<Winner>(`${WINNERS_PATH}/${id}`);
  return data;
};

export const createWinner = async (payload: Winner): Promise<Winner> => {
  const { data } = await request<Winner>(
    WINNERS_PATH,
    winnersRequest('POST', payload),
  );

  return data;
};

export const updateWinner = async (
  id: number,
  payload: Omit<Winner, 'id'>,
): Promise<Winner> => {
  const { data } = await request<Winner>(
    `${WINNERS_PATH}/${id}`,
    winnersRequest('PUT', payload),
  );

  return data;
};

export const deleteWinner = async (id: number): Promise<void> => {
  await request<void>(`${WINNERS_PATH}/${id}`, { method: 'DELETE' }, 'void');
};
