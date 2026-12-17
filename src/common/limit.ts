import { BadRequestException } from '@nestjs/common';

// Rejects page sizes outside 1..max, so a single query cannot ask for unbounded data
export function assertLimit(limit: number, max: number): void {
  if (!Number.isInteger(limit) || limit < 1 || limit > max) {
    throw new BadRequestException(`limit must be between 1 and ${max}`);
  }
}
