import { Field, ID, ObjectType } from '@nestjs/graphql';
import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Farm } from '../farms/farm.entity.js';
import { AnimalStatus } from './animal-status.enum.js';

@ObjectType()
@Entity()
export class Animal {
  @Field(() => ID)
  @PrimaryGeneratedColumn()
  id: number;

  @Field()
  @Column({ unique: true })
  tag: string;

  @Field(() => String, { nullable: true })
  @Column({ type: 'varchar', nullable: true })
  name: string | null;

  @Field(() => AnimalStatus)
  @Column({ type: 'enum', enum: AnimalStatus, default: AnimalStatus.ACTIVE })
  status: AnimalStatus;

  @Index()
  @Column()
  farmId: number;

  @ManyToOne(() => Farm, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'farmId' })
  farm: Farm;

  @Field()
  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}