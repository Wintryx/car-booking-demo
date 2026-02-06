import {TestBed} from '@angular/core/testing';

import {CheckoutStepsComponent} from './checkout-steps.component';

describe('CheckoutStepsComponent', (): void => {
  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [CheckoutStepsComponent],
    }).compileComponents();
  });

  it('should create', (): void => {
    const fixture = TestBed.createComponent(CheckoutStepsComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders the step labels', (): void => {
    const fixture = TestBed.createComponent(CheckoutStepsComponent);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Kontaktdaten');
    expect(text).toContain('Abholung/Lieferung');
    expect(text).toContain('Kaufvertrag');
  });
});
