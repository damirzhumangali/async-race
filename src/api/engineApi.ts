import type { EngineResponse } from '../types/models';
import { request } from './client';

type EngineMode = 'started' | 'stopped' | 'drive';

const enginePath = (id: number, status: EngineMode): string => {
  const params = new URLSearchParams({
    id: String(id),
    status,
  });

  return `/engine?${params.toString()}`;
};

const patchEngine = async <T>(id: number, status: EngineMode): Promise<T> => {
  const { data } = await request<T>(enginePath(id, status), {
    method: 'PATCH',
  });
  return data;
};

export const startEngine = (id: number): Promise<EngineResponse> =>
  patchEngine<EngineResponse>(id, 'started');

export const stopEngine = (id: number): Promise<EngineResponse> =>
  patchEngine<EngineResponse>(id, 'stopped');

export const driveEngine = async (id: number): Promise<void> => {
  await patchEngine<{ success: boolean }>(id, 'drive');
};
