import { ParseIntPipe } from '@nestjs/common';
import {
  Args,
  Context,
  ID,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Animal } from '../animals/animal.entity.js';
import type { GqlContext } from '../common/gql-context.js';
import { Reading } from './reading.entity.js';
import { ReadingsService } from './readings.service.js';

@Resolver(() => Reading)
export class ReadingsResolver {
  constructor(private readonly readingsService: ReadingsService) {}

  @Query(() => Reading, { nullable: true })
  reading(
    @Args('id', { type: () => ID }, ParseIntPipe) id: number,
  ): Promise<Reading | null> {
    return this.readingsService.findById(id);
  }

  @ResolveField(() => Animal)
  animal(
    @Parent() reading: Reading,
    @Context() ctx: GqlContext,
  ): Promise<Animal | null> {
    return ctx.loaders.animalById.load(reading.animalId);
  }
}
