import { ParseIntPipe } from '@nestjs/common';
import { Args, ID, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { Animal } from '../animals/animal.entity.js';
import { AnimalsService } from '../animals/animals.service.js';
import { Reading } from './reading.entity.js';
import { ReadingsService } from './readings.service.js';

@Resolver(() => Reading)
export class ReadingsResolver {
  constructor(
    private readonly readingsService: ReadingsService,
    private readonly animalsService: AnimalsService,
  ) {}

  @Query(() => Reading, { nullable: true })
  reading(@Args('id', { type: () => ID }, ParseIntPipe) id: number): Promise<Reading | null> {
    return this.readingsService.findById(id);
  }

  @ResolveField(() => Animal)
  animal(@Parent() reading: Reading): Promise<Animal | null> {
    return this.animalsService.findById(reading.animalId);
  }
}
