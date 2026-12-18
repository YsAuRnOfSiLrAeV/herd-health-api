import { Field, Float, InputType, Int } from '@nestjs/graphql';

@InputType()
export class ReadingInput {
  @Field(() => Int)
  animalId: number;

  @Field(() => Float)
  temperature: number;

  @Field(() => Int)
  activity: number;

  @Field()
  recordedAt: Date;
}
