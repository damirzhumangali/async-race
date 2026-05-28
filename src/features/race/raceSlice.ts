import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { CarRaceState, WinnerAnnouncement } from '../../types/models';

interface PageRaceState {
  sessionId: number;
  carIds: number[];
}

interface RaceState {
  cars: Record<number, CarRaceState>;
  pageRace: PageRaceState | null;
  winner: WinnerAnnouncement | null;
}

const createIdleCarRace = (token: number = 0): CarRaceState => ({
  status: 'idle',
  durationMs: 0,
  token,
});

const initialState: RaceState = {
  cars: {},
  pageRace: null,
  winner: null,
};

const matchesToken = (
  entry: CarRaceState | undefined,
  token: number,
): entry is CarRaceState => entry !== undefined && entry.token === token;

const raceSlice = createSlice({
  name: 'race',
  initialState,
  reducers: {
    setCarStarting: (
      state,
      action: PayloadAction<{ carId: number; token: number }>,
    ) => {
      state.cars[action.payload.carId] = {
        status: 'starting',
        durationMs: 0,
        token: action.payload.token,
      };
    },
    setCarDriving: (
      state,
      action: PayloadAction<{
        carId: number;
        token: number;
        durationMs: number;
      }>,
    ) => {
      const entry = state.cars[action.payload.carId];

      if (!matchesToken(entry, action.payload.token)) {
        return;
      }

      entry.status = 'driving';
      entry.durationMs = action.payload.durationMs;
    },
    setCarBroken: (
      state,
      action: PayloadAction<{ carId: number; token: number }>,
    ) => {
      const entry = state.cars[action.payload.carId];

      if (matchesToken(entry, action.payload.token)) {
        entry.status = 'broken';
      }
    },
    setCarFinished: (
      state,
      action: PayloadAction<{ carId: number; token: number }>,
    ) => {
      const entry = state.cars[action.payload.carId];

      if (matchesToken(entry, action.payload.token)) {
        entry.status = 'finished';
      }
    },
    setCarStopping: (
      state,
      action: PayloadAction<{ carId: number; token: number }>,
    ) => {
      const entry = state.cars[action.payload.carId];

      if (matchesToken(entry, action.payload.token)) {
        entry.status = 'stopping';
      }
    },
    resetRaceCar: (
      state,
      action: PayloadAction<{ carId: number; token: number }>,
    ) => {
      state.cars[action.payload.carId] = createIdleCarRace(
        action.payload.token,
      );
    },
    clearRaceCar: (state, action: PayloadAction<number>) => {
      delete state.cars[action.payload];
    },
    beginPageRace: (
      state,
      action: PayloadAction<{ sessionId: number; carIds: number[] }>,
    ) => {
      state.pageRace = action.payload;
      state.winner = null;
    },
    completePageRace: (state, action: PayloadAction<number>) => {
      if (state.pageRace?.sessionId === action.payload) {
        state.pageRace = null;
      }
    },
    announceWinner: (
      state,
      action: PayloadAction<{ sessionId: number; winner: WinnerAnnouncement }>,
    ) => {
      if (
        state.pageRace?.sessionId === action.payload.sessionId &&
        !state.winner
      ) {
        state.winner = action.payload.winner;
      }
    },
    clearWinner: (state) => {
      state.winner = null;
    },
  },
});

export const {
  announceWinner,
  beginPageRace,
  clearRaceCar,
  clearWinner,
  completePageRace,
  resetRaceCar,
  setCarBroken,
  setCarDriving,
  setCarFinished,
  setCarStarting,
  setCarStopping,
} = raceSlice.actions;

export const selectRaceState = (state: RootState): RaceState => state.race;

export const selectCarRace = (state: RootState, carId: number): CarRaceState =>
  state.race.cars[carId] ?? createIdleCarRace();

export const selectHasActiveCars = (state: RootState): boolean =>
  Object.values(state.race.cars).some((item) => item.status !== 'idle');

export default raceSlice.reducer;
