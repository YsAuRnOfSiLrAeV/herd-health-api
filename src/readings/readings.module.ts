import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnimalsModule } from '../animals/animals.module.js';
import { AnimalReadingsResolver } from './animal-readings.resolver.js';
import { Reading } from './reading.entity.js';
import { ReadingsResolver } from './readings.resolver.js';
import { ReadingsService } from './readings.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Reading]), AnimalsModule],
  providers: [ReadingsService, ReadingsResolver, AnimalReadingsResolver],
  exports: [ReadingsService],
})
export class ReadingsModule {}
