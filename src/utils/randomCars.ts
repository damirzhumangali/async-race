import type { CarDraft } from '../types/models';
import { RANDOM_CARS_COUNT } from './constants';

const BRANDS = [
  'Tesla',
  'Ford',
  'BMW',
  'Audi',
  'Chevrolet',
  'Porsche',
  'Toyota',
  'Nissan',
  'Mazda',
  'Lexus',
  'Dodge',
  'McLaren',
];

const MODELS = [
  'Roadster',
  'Mustang',
  'M3',
  'R8',
  'Camaro',
  '911 Turbo',
  'Supra',
  'Skyline',
  'RX-7',
  'LC 500',
  'Charger',
  'P1',
];

const randomIndex = (length: number): number =>
  Math.floor(Math.random() * length);

const pickRandom = (values: string[]): string => {
  const value = values[randomIndex(values.length)];
  return value ?? '';
};

const buildRandomColor = (): string => {
  const value = Math.floor(Math.random() * 0xffffff);

  return `#${value.toString(16).padStart(6, '0')}`;
};

const buildRandomName = (): string =>
  `${pickRandom(BRANDS)} ${pickRandom(MODELS)}`;

export const buildRandomCar = (): CarDraft => ({
  name: buildRandomName(),
  color: buildRandomColor(),
});

export const buildRandomCars = (
  count: number = RANDOM_CARS_COUNT,
): CarDraft[] => Array.from({ length: count }, buildRandomCar);
