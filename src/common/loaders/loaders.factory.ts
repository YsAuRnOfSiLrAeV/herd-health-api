import { Injectable } from '@nestjs/common';
import DataLoader from 'dataloader';
import { Animal } from '../../animals/animal.entity.js';
import { AnimalsService } from '../../animals/animals.service.js';
import { Farm } from '../../farms/farm.entity.js';
import { FarmsService } from '../../farms/farms.service.js';
import { Reading } from '../../readings/reading.entity.js';
import { ReadingsService } from '../../readings/readings.service.js';

export interface Loaders {
  farmById: DataLoader<number, Farm | null>;
  animalById: DataLoader<number, Animal | null>;
  // The limit is part of the SQL, so keys with different limits cannot share a batch
  animalsByFarmId: (limit: number) => DataLoader<number, Animal[]>;
  latestReadingsByAnimalId: (limit: number) => DataLoader<number, Reading[]>;
}

// Puts rows back in the order of the keys
// DataLoader resolves promise i with result i, and Postgres does not keep the IN order
function orderByKeys<T>(
  keys: readonly number[],
  rows: T[],
  keyOf: (row: T) => number,
): (T | null)[] {
  const byKey = new Map(rows.map((row) => [keyOf(row), row]));
  return keys.map((key) => byKey.get(key) ?? null);
}

function groupByKeys<T>(
  keys: readonly number[],
  rows: T[],
  keyOf: (row: T) => number,
): T[][] {
  const groups = new Map<number, T[]>();
  for (const row of rows) {
    const key = keyOf(row);
    const group = groups.get(key) ?? [];
    group.push(row);
    groups.set(key, group);
  }
  return keys.map((key) => groups.get(key) ?? []);
}

// One loader per limit value, created on first use and reused for the rest of the request
// Each batch function captures its limit through the closure
function loaderPerLimit<V>(
  makeBatch: (limit: number) => DataLoader.BatchLoadFn<number, V>,
): (limit: number) => DataLoader<number, V> {
  const byLimit = new Map<number, DataLoader<number, V>>();
  return (limit) => {
    let loader = byLimit.get(limit);
    if (!loader) {
      loader = new DataLoader<number, V>(makeBatch(limit));
      byLimit.set(limit, loader);
    }
    return loader;
  };
}

@Injectable()
export class LoadersFactory {
  constructor(
    private readonly farmsService: FarmsService,
    private readonly animalsService: AnimalsService,
    private readonly readingsService: ReadingsService,
  ) {}

  create(): Loaders {
    return {
      // Animal.farm: many animals point to one farm
      farmById: new DataLoader<number, Farm | null>(async (ids) =>
        orderByKeys(
          ids,
          await this.farmsService.findByIds(ids),
          (farm) => farm.id,
        ),
      ),

      // Reading.animal: many readings point to one animal
      animalById: new DataLoader<number, Animal | null>(async (ids) =>
        orderByKeys(
          ids,
          await this.animalsService.findByIds(ids),
          (animal) => animal.id,
        ),
      ),

      // Farm.animals: one farm has many animals, at most 'limit' per farm
      animalsByFarmId: loaderPerLimit<Animal[]>(
        (limit) => async (farmIds) =>
          groupByKeys(
            farmIds,
            await this.animalsService.findByFarmIds(farmIds, limit),
            (animal) => animal.farmId,
          ),
      ),

      // Animal.readings: the latest 'limit' readings per animal
      latestReadingsByAnimalId: loaderPerLimit<Reading[]>(
        (limit) => async (animalIds) =>
          groupByKeys(
            animalIds,
            await this.readingsService.findLatestByAnimalIds(animalIds, limit),
            (reading) => reading.animalId,
          ),
      ),
    };
  }
}
