import { ParseIntPipe } from '@nestjs/common';
import { Args, ID, Query, Resolver } from '@nestjs/graphql';
import { Farm } from './farm.entity.js';
import { FarmsService } from './farms.service.js';

@Resolver(() => Farm)
export class FarmsResolver {
  constructor(private readonly farmsService: FarmsService) {}

  @Query(() => [Farm])
  farms(): Promise<Farm[]> {
    return this.farmsService.findAll();
  }

  @Query(() => Farm, { nullable: true })
  farm(@Args('id', { type: () => ID }, ParseIntPipe) id: number): Promise<Farm | null> {
    return this.farmsService.findById(id);
  }
}
