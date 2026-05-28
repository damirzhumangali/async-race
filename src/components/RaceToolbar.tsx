import { RANDOM_CARS_COUNT } from '../utils/constants';

interface RaceToolbarProps {
  locked: boolean;
  canStartRace: boolean;
  canResetRace: boolean;
  isGenerating: boolean;
  onStartRace: () => void;
  onResetRace: () => void;
  onGenerate: () => void;
}

export const RaceToolbar = ({
  locked,
  canStartRace,
  canResetRace,
  isGenerating,
  onStartRace,
  onResetRace,
  onGenerate,
}: RaceToolbarProps) => (
  <section className="panel panel--toolbar">
    <div className="panel__header">
      <div>
        <p className="panel__eyebrow">Race Controls</p>
        <h2>Launch a full-page run or refill the grid instantly.</h2>
      </div>
    </div>
    <div className="toolbar">
      <button type="button" onClick={onStartRace} disabled={!canStartRace}>
        Start race
      </button>
      <button type="button" onClick={onResetRace} disabled={!canResetRace}>
        Reset race
      </button>
      <button
        type="button"
        onClick={onGenerate}
        disabled={locked || isGenerating}
      >
        Generate {RANDOM_CARS_COUNT}
      </button>
    </div>
  </section>
);
