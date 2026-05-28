import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { deleteWinner } from '../../api/winnersApi';
import { ApiError } from '../../api/client';
import { createCar, deleteCar, getCars, updateCar } from '../../api/garageApi';
import type { AppThunk, RootState } from '../../app/store';
import type { Car, CarDraft } from '../../types/models';
import {
  DEFAULT_CREATE_COLOR,
  DEFAULT_EDIT_COLOR,
  GARAGE_PAGE_SIZE,
  RANDOM_BATCH_SIZE,
} from '../../utils/constants';
import { runInBatches } from '../../utils/promise';
import { buildRandomCars } from '../../utils/randomCars';
import { normalizeCarName } from '../../utils/validators';
import { clearRaceCar } from '../race/raceSlice';

interface EditFormState extends CarDraft {
  carId: number | null;
}

interface GarageState {
  cars: Car[];
  total: number;
  page: number;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  createForm: CarDraft;
  editForm: EditFormState;
  isCreating: boolean;
  isUpdating: boolean;
  isGenerating: boolean;
  deletingIds: number[];
}

const initialState: GarageState = {
  cars: [],
  total: 0,
  page: 1,
  status: 'idle',
  error: null,
  createForm: {
    name: '',
    color: DEFAULT_CREATE_COLOR,
  },
  editForm: {
    carId: null,
    name: '',
    color: DEFAULT_EDIT_COLOR,
  },
  isCreating: false,
  isUpdating: false,
  isGenerating: false,
  deletingIds: [],
};

const defaultEditForm = (): EditFormState => ({
  carId: null,
  name: '',
  color: DEFAULT_EDIT_COLOR,
});

const withoutDeletingId = (ids: number[], targetId: number): number[] =>
  ids.filter((item) => item !== targetId);

const getDeletionPage = (page: number, total: number): number => {
  const nextTotal = Math.max(total - 1, 0);
  const firstItemIndex = (page - 1) * GARAGE_PAGE_SIZE;

  if (page > 1 && nextTotal <= firstItemIndex) {
    return page - 1;
  }

  return page;
};

const garageSlice = createSlice({
  name: 'garage',
  initialState,
  reducers: {
    setGaragePage: (state, action: PayloadAction<number>) => {
      state.page = action.payload;
    },
    updateCreateForm: (state, action: PayloadAction<Partial<CarDraft>>) => {
      state.createForm = { ...state.createForm, ...action.payload };
    },
    updateEditForm: (state, action: PayloadAction<Partial<EditFormState>>) => {
      state.editForm = { ...state.editForm, ...action.payload };
    },
    selectGarageCar: (state, action: PayloadAction<Car>) => {
      state.editForm = {
        carId: action.payload.id,
        name: action.payload.name,
        color: action.payload.color,
      };
    },
    clearEditForm: (state) => {
      state.editForm = defaultEditForm();
    },
    setGarageLoading: (state) => {
      state.status = 'loading';
      state.error = null;
    },
    setGarageData: (
      state,
      action: PayloadAction<{ cars: Car[]; total: number }>,
    ) => {
      state.cars = action.payload.cars;
      state.total = action.payload.total;
      state.status = 'succeeded';
      state.error = null;
    },
    setGarageError: (state, action: PayloadAction<string>) => {
      state.status = 'failed';
      state.error = action.payload;
    },
    setCreating: (state, action: PayloadAction<boolean>) => {
      state.isCreating = action.payload;
    },
    setUpdating: (state, action: PayloadAction<boolean>) => {
      state.isUpdating = action.payload;
    },
    setGenerating: (state, action: PayloadAction<boolean>) => {
      state.isGenerating = action.payload;
    },
    addDeletingId: (state, action: PayloadAction<number>) => {
      state.deletingIds.push(action.payload);
    },
    removeDeletingId: (state, action: PayloadAction<number>) => {
      state.deletingIds = withoutDeletingId(state.deletingIds, action.payload);
    },
  },
});

export const {
  addDeletingId,
  clearEditForm,
  removeDeletingId,
  selectGarageCar,
  setCreating,
  setGarageData,
  setGarageError,
  setGarageLoading,
  setGaragePage,
  setGenerating,
  setUpdating,
  updateCreateForm,
  updateEditForm,
} = garageSlice.actions;

const ignoreMissingWinner = async (carId: number): Promise<void> => {
  try {
    await deleteWinner(carId);
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 404) {
      throw error;
    }
  }
};

const refreshGaragePage = async (
  dispatch: (action: unknown) => unknown,
  page: number,
): Promise<void> => {
  dispatch(setGarageLoading());

  try {
    const result = await getCars(page, GARAGE_PAGE_SIZE);
    dispatch(setGarageData({ cars: result.items, total: result.total }));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to load garage.';

    dispatch(setGarageError(message));
  }
};

export const fetchGaragePage =
  (): AppThunk<Promise<void>> => async (dispatch, getState) => {
    await refreshGaragePage(dispatch, getState().garage.page);
  };

export const createGarageCar =
  (): AppThunk<Promise<void>> => async (dispatch, getState) => {
    const { createForm } = getState().garage;
    dispatch(setCreating(true));

    try {
      await createCar({
        name: normalizeCarName(createForm.name),
        color: createForm.color,
      });
      dispatch(updateCreateForm({ name: '', color: DEFAULT_CREATE_COLOR }));
      await dispatch(fetchGaragePage());
    } finally {
      dispatch(setCreating(false));
    }
  };

export const updateGarageCar =
  (): AppThunk<Promise<void>> => async (dispatch, getState) => {
    const { editForm } = getState().garage;

    if (!editForm.carId) {
      return;
    }

    dispatch(setUpdating(true));

    try {
      const updatedCar = await updateCar(editForm.carId, {
        name: normalizeCarName(editForm.name),
        color: editForm.color,
      });
      dispatch(selectGarageCar(updatedCar));
      await dispatch(fetchGaragePage());
    } finally {
      dispatch(setUpdating(false));
    }
  };

export const deleteGarageCar =
  (carId: number): AppThunk<Promise<void>> =>
  async (dispatch, getState) => {
    const { page, total, editForm } = getState().garage;
    dispatch(addDeletingId(carId));

    try {
      await Promise.all([deleteCar(carId), ignoreMissingWinner(carId)]);
      dispatch(clearRaceCar(carId));

      if (editForm.carId === carId) {
        dispatch(clearEditForm());
      }

      const nextPage = getDeletionPage(page, total);

      if (nextPage !== page) {
        dispatch(setGaragePage(nextPage));
        return;
      }

      await dispatch(fetchGaragePage());
    } finally {
      dispatch(removeDeletingId(carId));
    }
  };

export const generateGarageCars =
  (): AppThunk<Promise<void>> => async (dispatch) => {
    dispatch(setGenerating(true));

    try {
      const cars = buildRandomCars();
      await runInBatches(cars, RANDOM_BATCH_SIZE, createCar);
      await dispatch(fetchGaragePage());
    } finally {
      dispatch(setGenerating(false));
    }
  };

export const selectGarageState = (state: RootState): GarageState =>
  state.garage;

export const selectGarageCars = (state: RootState): Car[] => state.garage.cars;

export default garageSlice.reducer;
