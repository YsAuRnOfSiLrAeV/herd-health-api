import { ParseIntPipe } from '@nestjs/common';
import { Args, ID, Parent, Query, ResolveField, Resolver } from '@nestjs/graphql';
import { Animal } from './animal.entity.js';
import { AnimalsService } from './animals.service.js';
import { FarmsService } from '../farms/farms.service.js';
import { Farm } from '../farms/farm.entity.js';

@Resolver(() => Animal)
export class AnimalsResolver {
  constructor(
    private readonly animalsService: AnimalsService,
    private readonly farmsService: FarmsService,
  ) {}

  @Query(() => Animal, { nullable: true })
  animal(@Args('id', { type: () => ID }, ParseIntPipe) id: number): Promise<Animal | null> {
    return this.animalsService.findById(id);
  }

  @ResolveField(() => Farm)
  farm(@Parent() animal: Animal): Promise<Farm | null> {
    return this.farmsService.findById(animal.farmId);
  }
}