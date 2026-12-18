import { BadRequestException, ParseIntPipe } from '@nestjs/common';
import {
  Args,
  Context,
  ID,
  Mutation,
  Parent,
  Query,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Animal } from '../animals/animal.entity.js';
import type { GqlContext } from '../common/gql-context.js';
import { IngestReadingsResult } from './ingest-readings.result.js';
import { Reading } from './reading.entity.js';
import { ReadingInput } from './reading.input.js';
import { ReadingsService } from './readings.service.js';

const MAX_BATCH = 1000;

@Resolver(() => Reading)
export class ReadingsResolver {
  constructor(private readonly readingsService: ReadingsService) {}

  @Query(() => Reading, { nullable: true })
  reading(
    @Args('id', { type: () => ID }, ParseIntPipe) id: number,
  ): Promise<Reading | null> {
    return this.readingsService.findById(id);
  }

  @Mutation(() => IngestReadingsResult)
  ingestReadings(
    @Args('readings', { type: () => [ReadingInput] }) readings: ReadingInput[],
  ): Promise<IngestReadingsResult> {
    if (readings.length === 0 || readings.length > MAX_BATCH) {
      throw new BadRequestException(
        `batch size must be between 1 and ${MAX_BATCH}`,
      );
    }
    return this.readingsService.ingest(readings);
  }

  @ResolveField(() => Animal)
  animal(
    @Parent() reading: Reading,
    @Context() ctx: GqlContext,
  ): Promise<Animal | null> {
    return ctx.loaders.animalById.load(reading.animalId);
  }
}
