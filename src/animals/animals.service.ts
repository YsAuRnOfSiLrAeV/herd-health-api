import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Animal } from './animal.entity.js';

@Injectable()
export class AnimalsService {
  constructor(
    @InjectRepository(Animal) private readonly animalsRepo: Repository<Animal>,
  ) {}

  findById(id: number): Promise<Animal | null> {
    return this.animalsRepo.findOneBy({ id });
  }

  findByIds(ids: readonly number[]): Promise<Animal[]> {
    return this.animalsRepo.findBy({ id: In([...ids]) });
  }

  // The first 'limit' animals of every farm in one query
  // A plain LIMIT would cut the whole result, so ROW_NUMBER numbers the animals
  // inside every farm and the outer query keeps rows 1..limit
  async findByFarmIds(
    farmIds: readonly number[],
    limit: number,
  ): Promise<Animal[]> {
    const rows: unknown[] = await this.animalsRepo.query(
      `
      SELECT id, tag, name, status, "farmId", "createdAt"
      FROM (
        SELECT
          a.*,
          ROW_NUMBER() OVER (PARTITION BY a."farmId" ORDER BY a.id) AS rn
        FROM animal a
        WHERE a."farmId" = ANY($1)
      ) ranked
      WHERE rn <= $2
      ORDER BY "farmId", id
      `,
      [[...farmIds], limit],
    );
    // Raw rows are plain objects, create() turns them into Animal entities
    return this.animalsRepo.create(rows as Partial<Animal>[]);
  }
}
