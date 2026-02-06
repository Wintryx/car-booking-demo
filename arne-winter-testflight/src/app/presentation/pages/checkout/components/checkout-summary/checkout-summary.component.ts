import {ChangeDetectionStrategy, Component, input} from '@angular/core';

import type {CheckoutSummary} from '../../checkout-page.models';

@Component({
  selector: 'app-checkout-summary',
  standalone: true,
  templateUrl: './checkout-summary.component.html',
  styleUrl: './checkout-summary.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutSummaryComponent {
  /**
   * Summary data shown in the checkout sidebar card.
   */
  readonly summary = input.required<CheckoutSummary>();
}
