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
import type { GqlContext } from '../common/gql-context.js';
import { Farm } from '../farms/farm.entity.js';
import { Animal } from './animal.entity.js';
import { AnimalsService } from './animals.service.js';

@Resolver(() => Animal)
export class AnimalsResolver {
  constructor(private readonly animalsService: AnimalsService) {}

  @Query(() => Animal, { nullable: true })
  animal(
    @Args('id', { type: () => ID }, ParseIntPipe) id: number,
  ): Promise<Animal | null> {
    return this.animalsService.findById(id);
  }

  @ResolveField(() => Farm)
  farm(
    @Parent() animal: Animal,
    @Context() ctx: GqlContext,
  ): Promise<Farm | null> {
    return ctx.loaders.farmById.load(animal.farmId);
  }
}
