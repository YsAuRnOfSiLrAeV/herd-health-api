import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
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
