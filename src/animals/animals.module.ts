import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FarmsModule } from '../farms/farms.module.js';
import { Animal } from './animal.entity.js';
import { AnimalsResolver } from './animals.resolver.js';
import { AnimalsService } from './animals.service.js';
import { FarmAnimalsResolver } from './farm-animals.resolver.js';

@Module({
  imports: [
    // Registers Repository<Animal> and lets autoLoadEntities create the "animal" table.
    TypeOrmModule.forFeature([Animal]),
    // Gives access to FarmsService (exported there), needed for the Animal.farm field.
    FarmsModule,
  ],
  providers: [AnimalsService, AnimalsResolver, FarmAnimalsResolver],
  exports: [AnimalsService],
})
export class AnimalsModule {}
