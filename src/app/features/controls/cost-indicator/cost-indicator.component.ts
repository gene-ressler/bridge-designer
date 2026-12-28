/* Copyright (c) 2025-2026 Gene Ressler
   SPDX-License-Identifier: GPL-3.0-or-later */

import { Component } from '@angular/core';
import { BridgeCostService } from '../../../shared/services/bridge-cost.service';
import { USDCurrencyPipe } from '../../../shared/core/usd-currency-pipe';

/** A cost indicator toolbar widget. */
@Component({
  selector: 'cost-indicator',
  imports: [USDCurrencyPipe],
  templateUrl: './cost-indicator.component.html',
  styleUrl: './cost-indicator.component.css',
})
export class CostIndicatorComponent {
  constructor(private readonly bridgeCostService: BridgeCostService) {}

  get cost(): number {
    return this.bridgeCostService.allCosts;
  }
}
