import { BadRequestException } from '@nestjs/common';
import { Args, Int, Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { Animal } from '../animals/animal.entity.js';
import { Reading } from './reading.entity.js';
import { ReadingsService } from './readings.service.js';

const MAX_READINGS = 500;

@Resolver(() => Animal)
export class AnimalReadingsResolver {
  constructor(private readonly readingsService: ReadingsService) {}

  @ResolveField(() => [Reading])
  readings(
    @Parent() animal: Animal,
    @Args('limit', { type: () => Int, defaultValue: 50 }) limit: number,
  ): Promise<Reading[]> {
    if (limit < 1 || limit > MAX_READINGS) {
      throw new BadRequestException(`limit must be between 1 and ${MAX_READINGS}`);
    }
    return this.readingsService.findLatestByAnimalId(animal.id, limit);
  }
}
