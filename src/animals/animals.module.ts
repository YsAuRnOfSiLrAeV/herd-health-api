import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Animal } from './animal.entity.js';
import { AnimalsResolver } from './animals.resolver.js';
import { AnimalsService } from './animals.service.js';
import { FarmAnimalsResolver } from './farm-animals.resolver.js';

@Module({
  imports: [TypeOrmModule.forFeature([Animal])],
  providers: [AnimalsService, AnimalsResolver, FarmAnimalsResolver],
  exports: [AnimalsService],
})
export class AnimalsModule {}
