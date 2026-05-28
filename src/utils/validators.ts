import { MAX_CAR_NAME_LENGTH } from './constants';

export const normalizeCarName = (value: string): string =>
  value.replace(/\s+/g, ' ').trim();

export const getCarNameError = (value: string): string | null => {
  const normalized = normalizeCarName(value);

  if (!normalized) {
    return 'Enter a car name.';
  }

  if (normalized.length > MAX_CAR_NAME_LENGTH) {
    return `Use ${MAX_CAR_NAME_LENGTH} characters or fewer.`;
  }

  return null;
};

export const isCarNameValid = (value: string): boolean =>
  getCarNameError(value) === null;
