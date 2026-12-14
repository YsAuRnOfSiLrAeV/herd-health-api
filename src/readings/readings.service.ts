import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reading } from './reading.entity.js';

@Injectable()
export class ReadingsService {
  constructor(
    @InjectRepository(Reading) private readonly readingsRepo: Repository<Reading>,
  ) {}

  findById(id: number): Promise<Reading | null> {
    return this.readingsRepo.findOneBy({ id });
  }

  findLatestByAnimalId(animalId: number, limit: number): Promise<Reading[]> {
    return this.readingsRepo.find({
      where: { animalId },
      order: { recordedAt: 'DESC' },
      take: limit,
    });
  }
}
