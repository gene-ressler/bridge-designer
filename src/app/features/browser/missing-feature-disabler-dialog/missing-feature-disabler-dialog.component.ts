/* Copyright (c) 2025-2026 Gene Ressler
   SPDX-License-Identifier: GPL-3.0-or-later */

import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ViewChild } from '@angular/core';
import { ConfirmationDialogComponent } from '../../../shared/components/confirmation-dialog/confirmation-dialog.component';
import { UiStateService } from '../../controls/management/ui-state.service';
import { EventBrokerService, EventOrigin } from '../../../shared/services/event-broker.service';
import { BROWSER_FEATURES } from '../browser-checks';

/**
 * A component for disabling features due to missing device capabilities
 * and a dialog for informing the user.
 *
 * Unlike most dialogs, this one is used directly by the app, not via the event broker.
 */
@Component({
  selector: 'missing-feature-disabler-dialog',
  imports: [ConfirmationDialogComponent],
  templateUrl: './missing-feature-disabler-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MissingFeatureDisablerDialogComponent {
  disabled: string[] = [];
  readonly headerHtml: string = $localize`:Title of dialog listing features disabled due to missing browser capabilities:Features disabled`;

  @ViewChild('dialog') dialog!: ConfirmationDialogComponent;

  constructor(
    private readonly changeDetectorRef: ChangeDetectorRef,
    private readonly eventBrokerService: EventBrokerService,
    private readonly uiStateService: UiStateService,
  ) {}

  handleOkButtonClick(): void {
    // This continues the app welcome sequence.
    this.showTipDialog();
  }

  private showTipDialog(): void {
    this.eventBrokerService.tipRequest.next({ origin: EventOrigin.APP, data: 'startup' });
  }

  public disableAndInformUser(): void {
    this.disabled = this.disableFeatures();
    if (this.disabled.length === 0) {
      // Simulated user ack.
      this.handleOkButtonClick();
      return;
    }
    // Push text change to the confirmation dialog component.
    this.changeDetectorRef.detectChanges();
    this.dialog.open();
  }

  /** Quietly disable features when user has already been warned. */
  public disableFeatures(): string[] {
    const disabled = [];
    if (!BROWSER_FEATURES.webAssembly) {
      disabled.push(
        $localize`:Dialog list item giving a disabled feature:Export for 3d printing requires WebAssembly.`,
      );
      this.uiStateService.globallyDisable(this.eventBrokerService.print3dRequest);
    }
    if (!BROWSER_FEATURES.webgl2) {
      disabled.push(
        $localize`:Dialog list item giving a disabled feature:Fly-thru load test animation requires WebGL2.`,
      );
      // First toggle off, then disable.
      this.eventBrokerService.animationToggle.next({ origin: EventOrigin.MISSING_BROWSER_FEATURE_DIALOG, data: false });
      this.uiStateService.globallyDisable(this.eventBrokerService.animationToggle);
    }
    return disabled;
  }
}
