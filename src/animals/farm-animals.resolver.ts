import { Context, Parent, ResolveField, Resolver } from '@nestjs/graphql';
import type { GqlContext } from '../common/gql-context.js';
import { Farm } from '../farms/farm.entity.js';
import { Animal } from './animal.entity.js';

@Resolver(() => Farm)
export class FarmAnimalsResolver {
  @ResolveField(() => [Animal])
  animals(@Parent() farm: Farm, @Context() ctx: GqlContext): Promise<Animal[]> {
    return ctx.loaders.animalsByFarmId.load(farm.id);
  }
}
