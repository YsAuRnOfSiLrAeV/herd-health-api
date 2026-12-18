import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Animal } from '../animals/animal.entity.js';
import { IngestReadingsResult } from './ingest-readings.result.js';
import { ReadingInput } from './reading.input.js';
import { Reading } from './reading.entity.js';

@Injectable()
export class ReadingsService {
  constructor(
    @InjectRepository(Reading)
    private readonly readingsRepo: Repository<Reading>,
  ) {}

  findById(id: number): Promise<Reading | null> {
    return this.readingsRepo.findOneBy({ id });
  }

  async ingest(inputs: ReadingInput[]): Promise<IngestReadingsResult> {
    // Find which of the sent animal ids exist, so one bad row does not fail the whole batch
    const sentIds = [...new Set(inputs.map((input) => input.animalId))];
    const known = await this.readingsRepo.manager.find(Animal, {
      select: { id: true },
      where: { id: In(sentIds) },
    });
    const knownIds = new Set(known.map((animal) => animal.id));
    const unknownAnimalIds = sentIds.filter((id) => !knownIds.has(id));

    const rows = inputs
      .filter((input) => knownIds.has(input.animalId))
      .map((input) => ({
        animalId: input.animalId,
        temperature: input.temperature.toFixed(1),
        activity: input.activity,
        recordedAt: input.recordedAt,
      }));

    let inserted = 0;
    if (rows.length > 0) {
      // One INSERT for the whole batch
      // orIgnore(): a row with the same (animalId, recordedAt) is skipped, so a resent batch changes nothing
      // returning('id') gives back only the rows that were really inserted
      const result = await this.readingsRepo
        .createQueryBuilder()
        .insert()
        .into(Reading)
        .values(rows)
        .orIgnore()
        .returning('id')
        .execute();
      inserted = (result.raw as unknown[]).length;
    }

    return { received: inputs.length, inserted, unknownAnimalIds };
  }

  // The latest 'limit' readings of every animal in one query
  // Same window function idea as AnimalsService.findByFarmIds
  // The (animalId, recordedAt) unique index serves both the filter and the sort
  async findLatestByAnimalIds(
    animalIds: readonly number[],
    limit: number,
  ): Promise<Reading[]> {
    const rows: unknown[] = await this.readingsRepo.query(
      `SELECT id, "animalId", temperature, activity, "recordedAt", "receivedAt"
       FROM (
         SELECT r.*,
                ROW_NUMBER() OVER (PARTITION BY r."animalId" ORDER BY r."recordedAt" DESC) AS rn
         FROM reading r
         WHERE r."animalId" = ANY($1)
       ) ranked
       WHERE rn <= $2
       ORDER BY "animalId", "recordedAt" DESC`,
      [[...animalIds], limit],
    );
    return this.readingsRepo.create(rows as Partial<Reading>[]);
  }
}
