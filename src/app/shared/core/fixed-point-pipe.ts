import { DecimalPipe } from '@angular/common';
import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'fixed' })
export class FixedPointPipe implements PipeTransform {
  private readonly fixedPointPipe = new DecimalPipe($localize.locale ?? 'en-US');

  // Formats with locale grouping and decimal mark and two decimal places.
  transform(value: number | string | null | undefined): string {
    return `${this.fixedPointPipe.transform(value, '1.2-2') ?? '-.--'}`;
  }
}
