import {
  Args,
  Context,
  Int,
  Parent,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import { Animal } from '../animals/animal.entity.js';
import type { GqlContext } from '../common/gql-context.js';
import { assertLimit } from '../common/limit.js';
import { Reading } from './reading.entity.js';

const MAX_READINGS = 500;

@Resolver(() => Animal)
export class AnimalReadingsResolver {
  // All animals of this request that ask for the same limit share one loader
  @ResolveField(() => [Reading])
  readings(
    @Parent() animal: Animal,
    @Context() ctx: GqlContext,
    @Args('limit', { type: () => Int, defaultValue: 50 }) limit: number,
  ): Promise<Reading[]> {
    assertLimit(limit, MAX_READINGS);
    return ctx.loaders.latestReadingsByAnimalId(limit).load(animal.id);
  }
}
