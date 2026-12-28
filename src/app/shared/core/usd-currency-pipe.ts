import { CurrencyPipe } from '@angular/common';
import { Pipe, type PipeTransform } from '@angular/core';

@Pipe({ name: 'currency' })
export class USDCurrencyPipe implements PipeTransform {
  private readonly currencyPipe = new CurrencyPipe($localize.locale ?? 'en-US');

  // Formats numeric part with locale, but dollar sign as currency symbol.
  // See also app.config.ts.
  transform(value: number | string | null | undefined): string {
    return `${this.currencyPipe.transform(value, 'USD', 'symbol-narrow', '1.2-2') ?? '$-.--'}`;
  }
}
