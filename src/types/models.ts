export interface Car {
  id: number;
  name: string;
  color: string;
}

export interface CarDraft {
  name: string;
  color: string;
}

export interface PagedResult<T> {
  items: T[];
  total: number;
}

export interface EngineResponse {
  velocity: number;
  distance: number;
}

export interface Winner {
  id: number;
  wins: number;
  time: number;
}

export interface WinnerRow extends Winner {
  car: Car | null;
}

export type WinnerSortField = 'id' | 'wins' | 'time';

export type SortOrder = 'ASC' | 'DESC';

export type RaceStatus =
  | 'idle'
  | 'starting'
  | 'driving'
  | 'broken'
  | 'finished'
  | 'stopping';

export interface CarRaceState {
  status: RaceStatus;
  durationMs: number;
  token: number;
}

export interface WinnerAnnouncement {
  carId: number;
  name: string;
  time: number;
}
