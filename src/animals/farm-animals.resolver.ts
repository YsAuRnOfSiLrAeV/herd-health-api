import {
  Args,
  Context,
  Int,
  Parent,
  ResolveField,
  Resolver,
} from '@nestjs/graphql';
import type { GqlContext } from '../common/gql-context.js';
import { assertLimit } from '../common/limit.js';
import { Farm } from '../farms/farm.entity.js';
import { Animal } from './animal.entity.js';

const MAX_ANIMALS_PER_FARM = 200;

@Resolver(() => Farm)
export class FarmAnimalsResolver {
  @ResolveField(() => [Animal])
  animals(
    @Parent() farm: Farm,
    @Context() ctx: GqlContext,
    @Args('limit', { type: () => Int, defaultValue: 50 }) limit: number,
  ): Promise<Animal[]> {
    assertLimit(limit, MAX_ANIMALS_PER_FARM);
    return ctx.loaders.animalsByFarmId(limit).load(farm.id);
  }
}
