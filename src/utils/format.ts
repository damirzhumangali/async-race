const secondsFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatRaceTime = (seconds: number): string =>
  `${secondsFormatter.format(seconds)} s`;

export const formatCount = (
  value: number,
  singular: string,
  plural: string,
): string => `${value} ${value === 1 ? singular : plural}`;

export const toRaceSeconds = (durationMs: number): number =>
  Number((durationMs / 1000).toFixed(2));
