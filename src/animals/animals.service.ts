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

  findByFarmIds(farmIds: readonly number[]): Promise<Animal[]> {
    return this.animalsRepo.find({
      where: { farmId: In([...farmIds]) },
      order: { id: 'ASC' },
    });
  }
}
