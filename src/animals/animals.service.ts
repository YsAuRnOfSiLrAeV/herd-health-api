import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Animal } from './animal.entity.js';

@Injectable()
export class AnimalsService {
  constructor(
    @InjectRepository(Animal) private readonly animalsRepo: Repository<Animal>,
  ) {}
  
  findById(id: number): Promise<Animal | null> {
    return this.animalsRepo.findOneBy({ id });
  }

  findByFarmId(farmId: number): Promise<Animal[]> {
    return this.animalsRepo.find({ where: { farmId }, order: { id: 'ASC' } });
  }
}
