import { Field, Float, ID, Int, ObjectType } from '@nestjs/graphql';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Animal } from '../animals/animal.entity.js';

@ObjectType()
@Unique(['animalId', 'recordedAt'])
@Entity()
export class Reading {
  @Field(() => ID)
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  animalId: number;

  @ManyToOne(() => Animal, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'animalId' })
  animal: Animal;

  @Field(() => Float)
  @Column({ type: 'numeric', precision: 4, scale: 1 })
  temperature: string;

  @Field(() => Int)
  @Column({ type: 'int' })
  activity: number;

  @Field()
  @Column({ type: 'timestamptz' })
  recordedAt: Date;

  @Field()
  @CreateDateColumn({ type: 'timestamptz' })
  receivedAt: Date;
}
