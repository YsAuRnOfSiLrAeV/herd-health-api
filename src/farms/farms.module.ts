import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Farm } from './farm.entity.js';
import { FarmsResolver } from './farms.resolver.js';
import { FarmsService } from './farms.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Farm])],
  providers: [FarmsService, FarmsResolver],
  exports: [FarmsService],
})
export class FarmsModule {}
