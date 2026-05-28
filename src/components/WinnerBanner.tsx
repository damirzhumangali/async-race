import { createPortal } from 'react-dom';
import type { WinnerAnnouncement } from '../types/models';
import { formatRaceTime } from '../utils/format';

interface WinnerBannerProps {
  winner: WinnerAnnouncement | null;
}

export const WinnerBanner = ({ winner }: WinnerBannerProps) => {
  if (!winner) {
    return null;
  }

  return createPortal(
    <div className="winner-banner" aria-live="polite">
      <strong>{winner.name}</strong> wins the run in{' '}
      {formatRaceTime(winner.time)}.
    </div>,
    document.body,
  );
};
