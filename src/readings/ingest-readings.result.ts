import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class IngestReadingsResult {
  @Field(() => Int)
  received: number;

  // Lower than received when some rows were duplicates or had unknown animals
  @Field(() => Int)
  inserted: number;

  @Field(() => [Int])
  unknownAnimalIds: number[];
}
