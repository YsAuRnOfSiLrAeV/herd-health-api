import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Farm } from './farm.entity.js';

@Injectable()
export class FarmsService {
  constructor(@InjectRepository(Farm) private readonly farmsRepo: Repository<Farm>) {}

  findAll(): Promise<Farm[]> {
    return this.farmsRepo.find({ order: { id: 'ASC' } });
  }

  findById(id: number): Promise<Farm | null> {
    return this.farmsRepo.findOneBy({ id });
  }
}
