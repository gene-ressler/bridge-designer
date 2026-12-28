/* Copyright (c) 2025-2026 Gene Ressler
   SPDX-License-Identifier: GPL-3.0-or-later */

import { ApplicationConfig, DEFAULT_CURRENCY_CODE, ErrorHandler, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { registerLocaleData } from '@angular/common';
import localeZhHant from '@angular/common/locales/zh-Hant';
import { routes } from './app.routes';
import { COLLAPSE_ANALYSIS } from './features/fly-thru/pane/constants';
import { GlobalErrorHandlerService } from './shared/core/global-error-handler.service';
import { AnalysisService } from './shared/services/analysis.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    // All costs in USD regardless of app locale. See also USDCurrencyPipe.
    { provide: DEFAULT_CURRENCY_CODE, useValue: 'USD' },
    // We need an extra bridge analysis for animation. Would like to provide in
    // FlyThruPaneComponent, but that doesn't work because its injections can't be at component level.
    { provide: COLLAPSE_ANALYSIS, useClass: AnalysisService },
    { provide: ErrorHandler, useClass: GlobalErrorHandlerService },
  ],
};

// Explicitly equate Taiwan-specific locale code with library Traditional Chinese data.
registerLocaleData(localeZhHant, 'zh-Hant-TW');
