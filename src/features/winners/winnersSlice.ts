import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { ApiError } from '../../api/client';
import { getCar } from '../../api/garageApi';
import {
  createWinner,
  getWinner,
  getWinners,
  updateWinner,
} from '../../api/winnersApi';
import type { AppThunk, RootState } from '../../app/store';
import type {
  SortOrder,
  Winner,
  WinnerRow,
  WinnerSortField,
} from '../../types/models';
import { WINNERS_PAGE_SIZE } from '../../utils/constants';

interface WinnersState {
  items: WinnerRow[];
  total: number;
  page: number;
  sort: WinnerSortField;
  order: SortOrder;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: WinnersState = {
  items: [],
  total: 0,
  page: 1,
  sort: 'wins',
  order: 'DESC',
  status: 'idle',
  error: null,
};

const defaultOrder = (field: WinnerSortField): SortOrder =>
  field === 'id' ? 'ASC' : 'DESC';

const loadWinnerRow = async (winner: Winner): Promise<WinnerRow> => {
  try {
    const car = await getCar(winner.id);
    return { ...winner, car };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return { ...winner, car: null };
    }

    throw error;
  }
};

const winnersSlice = createSlice({
  name: 'winners',
  initialState,
  reducers: {
    setWinnersPage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    setWinnersSort: (state, action: PayloadAction<WinnerSortField>) => {
      const nextField = action.payload;

      if (state.sort === nextField) {
        state.order = state.order === 'ASC' ? 'DESC' : 'ASC';
        return;
      }

      state.sort = nextField;
      state.order = defaultOrder(nextField);
    },
    setWinnersLoading: (state) => {
      state.status = 'loading';
      state.error = null;
    },
    setWinnersData: (
      state,
      action: PayloadAction<{ items: WinnerRow[]; total: number }>,
    ) => {
      state.items = action.payload.items;
      state.total = action.payload.total;
      state.status = 'succeeded';
      state.error = null;
    },
    setWinnersError: (state, action: PayloadAction<string>) => {
      state.status = 'failed';
      state.error = action.payload;
    },
  },
});

export const {
  setWinnersData,
  setWinnersError,
  setWinnersLoading,
  setWinnersPage,
  setWinnersSort,
} = winnersSlice.actions;

export const fetchWinnersPage =
  (): AppThunk<Promise<void>> => async (dispatch, getState) => {
    const { page, sort, order } = getState().winners;
    dispatch(setWinnersLoading());

    try {
      const result = await getWinners({
        page,
        limit: WINNERS_PAGE_SIZE,
        sort,
        order,
      });
      const rows = await Promise.all(result.items.map(loadWinnerRow));
      dispatch(setWinnersData({ items: rows, total: result.total }));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load winners.';

      dispatch(setWinnersError(message));
    }
  };

export const recordRaceWinner =
  (carId: number, time: number): AppThunk<Promise<void>> =>
  async (dispatch) => {
    try {
      const currentWinner = await getWinner(carId);
      await updateWinner(carId, {
        wins: currentWinner.wins + 1,
        time: Math.min(currentWinner.time, time),
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        await createWinner({ id: carId, wins: 1, time });
      } else {
        throw error;
      }
    }

    await dispatch(fetchWinnersPage());
  };

export const selectWinnersState = (state: RootState): WinnersState =>
  state.winners;

export default winnersSlice.reducer;
