import {TestBed} from '@angular/core/testing';

import {CheckoutPageComponent} from './checkout-page.component';

describe('CheckoutPageComponent', (): void => {
  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [CheckoutPageComponent],
    }).compileComponents();
  });

  it('should create', (): void => {
    const fixture = TestBed.createComponent(CheckoutPageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});

