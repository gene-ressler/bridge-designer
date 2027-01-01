import { DatePipe } from '@angular/common';
import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'date' })
export class StandardDatePipe implements PipeTransform {
  private readonly datePipe = new DatePipe($localize.locale ?? 'en-US', undefined, { dateFormat: 'mediumDate' });

  // Formats counts with locale grouping
  transform(value: number | string | Date | undefined | null): string {
    value ||= new Date(Date.now());
    return this.datePipe.transform(value) ?? '-- --- --';
  }
}
