import { Module } from '@nestjs/common';
import { AnimalsModule } from '../../animals/animals.module.js';
import { FarmsModule } from '../../farms/farms.module.js';
import { ReadingsModule } from '../../readings/readings.module.js';
import { LoadersFactory } from './loaders.factory.js';

@Module({
  imports: [FarmsModule, AnimalsModule, ReadingsModule],
  providers: [LoadersFactory],
  exports: [LoadersFactory],
})
export class LoadersModule {}
