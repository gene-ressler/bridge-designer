import { DecimalPipe } from '@angular/common';
import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'count' })
export class CountPipe implements PipeTransform {
  private readonly fixedPointPipe = new DecimalPipe($localize.locale ?? 'en-US');

  // Formats counts with locale grouping
  transform(value: number | string | null | undefined): string {
    return `${this.fixedPointPipe.transform(value, '1.0-0') ?? '-'}`;
  }
}
