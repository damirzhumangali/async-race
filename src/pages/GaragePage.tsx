import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/hooks';
import { CarFormPanel } from '../components/CarFormPanel';
import { CarTrack } from '../components/CarTrack';
import { EmptyState } from '../components/EmptyState';
import { Pagination } from '../components/Pagination';
import { RaceToolbar } from '../components/RaceToolbar';
import {
  clearEditForm,
  createGarageCar,
  deleteGarageCar,
  fetchGaragePage,
  generateGarageCars,
  selectGarageCar,
  selectGarageState,
  setGaragePage,
  updateCreateForm,
  updateEditForm,
  updateGarageCar,
} from '../features/garage/garageSlice';
import {
  resetPageRace,
  startCar,
  startPageRace,
  stopCar,
} from '../features/race/raceThunks';
import {
  selectHasActiveCars,
  selectRaceState,
} from '../features/race/raceSlice';
import { GARAGE_PAGE_SIZE } from '../utils/constants';
import { formatCount } from '../utils/format';
import { getCarNameError } from '../utils/validators';

export const GaragePage = () => {
  const dispatch = useAppDispatch();
  const garage = useAppSelector(selectGarageState);
  const race = useAppSelector(selectRaceState);
  const locked = useAppSelector(selectHasActiveCars);
  const createError = getCarNameError(garage.createForm.name);
  const editError = getCarNameError(garage.editForm.name);
  const canResetRace = garage.cars.some(
    (car) => (race.cars[car.id]?.status ?? 'idle') !== 'idle',
  );

  useEffect(() => {
    dispatch(fetchGaragePage());
  }, [dispatch, garage.page]);

  return (
    <div className="page">
      <section className="page__headline">
        <div>
          <p className="page__eyebrow">Garage</p>
          <h2>{formatCount(garage.total, 'car', 'cars')}</h2>
        </div>
        <p>Page {garage.page}</p>
      </section>
      <div className="control-grid">
        <CarFormPanel
          title="Create"
          description="Add a new contender to the collection."
          submitLabel={garage.isCreating ? 'Saving...' : 'Create car'}
          name={garage.createForm.name}
          color={garage.createForm.color}
          error={createError}
          disabled={locked || garage.isCreating || garage.isGenerating}
          onSubmit={() => {
            dispatch(createGarageCar());
          }}
          onNameChange={(value) => dispatch(updateCreateForm({ name: value }))}
          onColorChange={(value) =>
            dispatch(updateCreateForm({ color: value }))
          }
        />
        <CarFormPanel
          title="Update"
          description="Tune the selected car before the next run."
          submitLabel={garage.isUpdating ? 'Updating...' : 'Update car'}
          name={garage.editForm.name}
          color={garage.editForm.color}
          error={garage.editForm.carId ? editError : 'Choose a car to edit.'}
          disabled={
            locked || garage.isUpdating || garage.editForm.carId === null
          }
          secondaryAction={
            <button
              type="button"
              onClick={() => dispatch(clearEditForm())}
              disabled={locked}
            >
              Clear
            </button>
          }
          onSubmit={() => {
            dispatch(updateGarageCar());
          }}
          onNameChange={(value) => dispatch(updateEditForm({ name: value }))}
          onColorChange={(value) => dispatch(updateEditForm({ color: value }))}
        />
      </div>
      <RaceToolbar
        locked={locked}
        isGenerating={garage.isGenerating}
        canStartRace={!locked && garage.cars.length > 0}
        canResetRace={canResetRace}
        onGenerate={() => {
          dispatch(generateGarageCars());
        }}
        onResetRace={() => {
          dispatch(resetPageRace());
        }}
        onStartRace={() => {
          dispatch(startPageRace());
        }}
      />
      {garage.error && <p className="status-card is-error">{garage.error}</p>}
      {garage.status === 'loading' && (
        <p className="status-card">Loading garage...</p>
      )}
      {garage.status !== 'loading' && garage.total === 0 && (
        <EmptyState
          title="No Cars"
          description="Create a car or generate a full grid to start racing."
        />
      )}
      <div className="garage-list">
        {garage.cars.map((car) => (
          <CarTrack
            key={car.id}
            car={car}
            race={
              race.cars[car.id] ?? { status: 'idle', durationMs: 0, token: 0 }
            }
            selected={garage.editForm.carId === car.id}
            deleting={garage.deletingIds.includes(car.id)}
            locked={locked}
            onStart={() => {
              dispatch(startCar(car.id));
            }}
            onStop={() => {
              dispatch(stopCar(car.id));
            }}
            onSelect={() => dispatch(selectGarageCar(car))}
            onDelete={() => {
              dispatch(deleteGarageCar(car.id));
            }}
          />
        ))}
      </div>
      <Pagination
        page={garage.page}
        total={garage.total}
        pageSize={GARAGE_PAGE_SIZE}
        disabled={locked}
        onChange={(nextPage) => dispatch(setGaragePage(nextPage))}
      />
    </div>
  );
};
