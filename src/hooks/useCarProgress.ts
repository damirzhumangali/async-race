import { useEffect, useState } from 'react';
import type { CarRaceState } from '../types/models';

export const useCarProgress = (race: CarRaceState): number => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frameId = 0;

    if (race.status === 'idle' || race.status === 'starting') {
      setProgress(0);
      return () => cancelAnimationFrame(frameId);
    }

    if (race.status === 'finished') {
      setProgress(1);
      return () => cancelAnimationFrame(frameId);
    }

    if (race.status !== 'driving') {
      return () => cancelAnimationFrame(frameId);
    }

    const startTime = performance.now();
    const durationMs = Math.max(race.durationMs, 1);

    const animate = (now: number): void => {
      const nextValue = Math.min((now - startTime) / durationMs, 1);
      setProgress(nextValue);

      if (nextValue < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [race.durationMs, race.status, race.token]);

  return progress;
};
