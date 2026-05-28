import { useCarProgress } from '../hooks/useCarProgress';
import { useTrackDistance } from '../hooks/useTrackDistance';
import type { Car, CarRaceState, RaceStatus } from '../types/models';
import { CarIcon } from './icons/CarIcon';
import { FinishFlag } from './icons/FinishFlag';

interface CarTrackProps {
  car: Car;
  race: CarRaceState;
  selected: boolean;
  deleting: boolean;
  locked: boolean;
  onStart: () => void;
  onStop: () => void;
  onSelect: () => void;
  onDelete: () => void;
}

const stopReadyStates: RaceStatus[] = [
  'driving',
  'broken',
  'finished',
  'stopping',
];

const statusLabel: Record<RaceStatus, string> = {
  idle: 'Ready',
  starting: 'Ignition',
  driving: 'Running',
  broken: 'Engine fault',
  finished: 'Finished',
  stopping: 'Resetting',
};

export const CarTrack = ({
  car,
  race,
  selected,
  deleting,
  locked,
  onStart,
  onStop,
  onSelect,
  onDelete,
}: CarTrackProps) => {
  const progress = useCarProgress(race);
  const [trackRef, distance] = useTrackDistance();
  const stopDisabled = !stopReadyStates.includes(race.status);
  const startDisabled = locked || race.status !== 'idle';

  return (
    <article className={`car-row ${selected ? 'is-selected' : ''}`}>
      <div className="car-row__meta">
        <div className="car-row__buttons">
          <button type="button" onClick={onStart} disabled={startDisabled}>
            Start
          </button>
          <button type="button" onClick={onStop} disabled={stopDisabled}>
            Stop
          </button>
          <button type="button" onClick={onSelect} disabled={locked}>
            Select
          </button>
          <button
            type="button"
            onClick={onDelete}
            disabled={locked || deleting}
          >
            Delete
          </button>
        </div>
        <div>
          <h3>{car.name}</h3>
          <p>{statusLabel[race.status]}</p>
        </div>
      </div>
      <div className="car-row__track" ref={trackRef}>
        <div className="track__lane" />
        <div
          className={`track__car is-${race.status}`}
          style={{ transform: `translateX(${progress * distance}px)` }}
        >
          <CarIcon color={car.color} className="track__car-icon" />
        </div>
        <FinishFlag />
      </div>
    </article>
  );
};
