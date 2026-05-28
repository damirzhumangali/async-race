import { ApiError } from '../../api/client';
import { driveEngine, startEngine, stopEngine } from '../../api/engineApi';
import type { AppThunk } from '../../app/store';
import { toRaceSeconds } from '../../utils/format';
import { recordRaceWinner } from '../winners/winnersSlice';
import {
  announceWinner,
  beginPageRace,
  clearWinner,
  completePageRace,
  resetRaceCar,
  selectCarRace,
  selectHasActiveCars,
  setCarBroken,
  setCarDriving,
  setCarFinished,
  setCarStarting,
  setCarStopping,
} from './raceSlice';

let raceToken = 1;
let pageRaceId = 1;

const nextToken = (): number => {
  raceToken += 1;
  return raceToken;
};

const nextPageRaceId = (): number => {
  pageRaceId += 1;
  return pageRaceId;
};

const toDurationMs = (distance: number, velocity: number): number =>
  Math.round(distance / velocity);

const resetCarWithNewToken =
  (carId: number): AppThunk<Promise<void>> =>
  async (dispatch) => {
    dispatch(resetRaceCar({ carId, token: nextToken() }));
  };

interface StartCarOptions {
  sessionId?: number;
  carName?: string;
  ignoreLock?: boolean;
}

export const startCar =
  (carId: number, options: StartCarOptions = {}): AppThunk<Promise<void>> =>
  async (dispatch, getState) => {
    if (!options.ignoreLock && selectHasActiveCars(getState())) {
      return;
    }

    const token = nextToken();
    dispatch(setCarStarting({ carId, token }));

    try {
      const engineData = await startEngine(carId);
      const durationMs = toDurationMs(engineData.distance, engineData.velocity);
      dispatch(setCarDriving({ carId, token, durationMs }));
      await driveEngine(carId);
      dispatch(setCarFinished({ carId, token }));

      if (options.sessionId && options.carName) {
        const { pageRace, winner } = getState().race;

        if (pageRace?.sessionId === options.sessionId && !winner) {
          const time = toRaceSeconds(durationMs);
          dispatch(
            announceWinner({
              sessionId: options.sessionId,
              winner: { carId, name: options.carName, time },
            }),
          );
          await dispatch(recordRaceWinner(carId, time));
        }
      }
    } catch (error) {
      if (error instanceof ApiError && error.status === 500) {
        dispatch(setCarBroken({ carId, token }));
        return;
      }

      await dispatch(resetCarWithNewToken(carId));
    }
  };

export const stopCar =
  (carId: number): AppThunk<Promise<void>> =>
  async (dispatch, getState) => {
    const current = selectCarRace(getState(), carId);

    if (current.status === 'idle') {
      return;
    }

    dispatch(setCarStopping({ carId, token: current.token }));

    try {
      await stopEngine(carId);
    } catch {
      // Intentionally ignored: the backend may already consider the car stopped.
    }

    await dispatch(resetCarWithNewToken(carId));
  };

export const startPageRace =
  (): AppThunk<Promise<void>> => async (dispatch, getState) => {
    const state = getState();

    if (selectHasActiveCars(state) || state.garage.cars.length === 0) {
      return;
    }

    const sessionId = nextPageRaceId();
    dispatch(
      beginPageRace({
        sessionId,
        carIds: state.garage.cars.map((car) => car.id),
      }),
    );

    await Promise.allSettled(
      state.garage.cars.map((car) =>
        dispatch(
          startCar(car.id, {
            sessionId,
            carName: car.name,
            ignoreLock: true,
          }),
        ),
      ),
    );

    dispatch(completePageRace(sessionId));
  };

export const resetPageRace =
  (): AppThunk<Promise<void>> => async (dispatch, getState) => {
    const carIds = getState().garage.cars.map((car) => car.id);
    const activeCars = carIds.filter(
      (carId) => selectCarRace(getState(), carId).status !== 'idle',
    );

    dispatch(clearWinner());

    if (getState().race.pageRace) {
      dispatch(completePageRace(getState().race.pageRace!.sessionId));
    }

    await Promise.allSettled(
      activeCars.map((carId) => dispatch(stopCar(carId))),
    );
  };
