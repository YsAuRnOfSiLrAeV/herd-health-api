import { Parent, ResolveField, Resolver } from '@nestjs/graphql';
import { Farm } from '../farms/farm.entity.js';
import { Animal } from './animal.entity.js';
import { AnimalsService } from './animals.service.js';

@Resolver(() => Farm)
export class FarmAnimalsResolver {
  constructor(private readonly animalsService: AnimalsService) {}

  @ResolveField(() => [Animal])
  animals(@Parent() farm: Farm): Promise<Animal[]> {
    return this.animalsService.findByFarmId(farm.id);
  }
}
