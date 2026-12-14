import { registerEnumType } from '@nestjs/graphql';

export enum AnimalStatus {
  ACTIVE = 'ACTIVE',
  SOLD = 'SOLD',
  DECEASED = 'DECEASED',
}

registerEnumType(AnimalStatus, { name: 'AnimalStatus' });