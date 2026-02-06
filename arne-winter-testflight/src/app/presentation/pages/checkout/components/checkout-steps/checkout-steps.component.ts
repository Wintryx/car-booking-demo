import {ChangeDetectionStrategy, Component} from '@angular/core';

@Component({
  selector: 'app-checkout-steps',
  standalone: true,
  templateUrl: './checkout-steps.component.html',
  styleUrl: './checkout-steps.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckoutStepsComponent {}
