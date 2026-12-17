import { ParseIntPipe } from '@nestjs/common';
import { Args, ID, Int, Query, Resolver } from '@nestjs/graphql';
import { assertLimit } from '../common/limit.js';
import { Farm } from './farm.entity.js';
import { FarmsService } from './farms.service.js';

const MAX_FARMS = 100;

@Resolver(() => Farm)
export class FarmsResolver {
  constructor(private readonly farmsService: FarmsService) {}

  @Query(() => [Farm])
  farms(
    @Args('limit', { type: () => Int, defaultValue: 50 }) limit: number,
  ): Promise<Farm[]> {
    assertLimit(limit, MAX_FARMS);
    return this.farmsService.findAll(limit);
  }

  @Query(() => Farm, { nullable: true })
  farm(
    @Args('id', { type: () => ID }, ParseIntPipe) id: number,
  ): Promise<Farm | null> {
    return this.farmsService.findById(id);
  }
}
