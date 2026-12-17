import { Injectable } from '@nestjs/common';
import DataLoader from 'dataloader';
import { Animal } from '../../animals/animal.entity.js';
import { AnimalsService } from '../../animals/animals.service.js';
import { Farm } from '../../farms/farm.entity.js';
import { FarmsService } from '../../farms/farms.service.js';

export interface Loaders {
  farmById: DataLoader<number, Farm | null>;
  animalById: DataLoader<number, Animal | null>;
  animalsByFarmId: DataLoader<number, Animal[]>;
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

@Injectable()
export class LoadersFactory {
  constructor(
    private readonly farmsService: FarmsService,
    private readonly animalsService: AnimalsService,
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

      // Farm.animals: one farm has many animals
      animalsByFarmId: new DataLoader<number, Animal[]>(async (farmIds) =>
        groupByKeys(
          farmIds,
          await this.animalsService.findByFarmIds(farmIds),
          (animal) => animal.farmId,
        ),
      ),
    };
  }
}
