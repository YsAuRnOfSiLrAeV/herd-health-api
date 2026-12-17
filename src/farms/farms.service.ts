import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Farm } from './farm.entity.js';

@Injectable()
export class FarmsService {
  constructor(
    @InjectRepository(Farm) private readonly farmsRepo: Repository<Farm>,
  ) {}

  findAll(limit: number): Promise<Farm[]> {
    return this.farmsRepo.find({ order: { id: 'ASC' }, take: limit });
  }

  findById(id: number): Promise<Farm | null> {
    return this.farmsRepo.findOneBy({ id });
  }

  findByIds(ids: readonly number[]): Promise<Farm[]> {
    return this.farmsRepo.findBy({ id: In([...ids]) });
  }
}
