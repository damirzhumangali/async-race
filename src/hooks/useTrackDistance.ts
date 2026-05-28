import { useEffect, useRef, useState, type RefObject } from 'react';
import { TRACK_SIDE_OFFSET } from '../utils/constants';

export const useTrackDistance = (): [
  RefObject<HTMLDivElement | null>,
  number,
] => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);

  useEffect(() => {
    const trackElement = trackRef.current;

    if (!trackElement) {
      return undefined;
    }

    const measure = (): void => {
      setDistance(Math.max(trackElement.clientWidth - TRACK_SIDE_OFFSET, 0));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(trackElement);
    return () => observer.disconnect();
  }, []);

  return [trackRef, distance];
};
