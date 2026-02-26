import {TestBed} from '@angular/core/testing';

import type {CheckoutSummary} from '../../checkout-page.models';
import {CheckoutSummaryComponent} from './checkout-summary.component';

describe('CheckoutSummaryComponent', (): void => {
  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [CheckoutSummaryComponent],
    }).compileComponents();
  });

  it('should create', (): void => {
    const fixture = TestBed.createComponent(CheckoutSummaryComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('renders summary details', (): void => {
    const fixture = TestBed.createComponent(CheckoutSummaryComponent);
    const summary: CheckoutSummary = {
      title: 'Rocks Electric',
      imageUrl: '/uploads/img_01.avif',
      imageAlt: 'Rocks Electric',
      priceLabel: 'EUR 8990.-',
      downPaymentLabel: '- EUR 500.-',
      remainingLabel: 'EUR 8490.-',
    };

    fixture.componentRef.setInput('summary', summary);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain(summary.title);
    expect(text).toContain(summary.priceLabel);
    expect(text).toContain(summary.downPaymentLabel);
    expect(text).toContain(summary.remainingLabel);
  });

  it('hides the image when none is provided', (): void => {
    const fixture = TestBed.createComponent(CheckoutSummaryComponent);
    const summary: CheckoutSummary = {
      title: 'Rocks Electric',
      imageUrl: null,
      imageAlt: 'Rocks Electric',
      priceLabel: '-',
      downPaymentLabel: '-',
      remainingLabel: '-',
    };

    fixture.componentRef.setInput('summary', summary);
    fixture.detectChanges();

    const image = fixture.nativeElement.querySelector('img');
    expect(image).toBeNull();
  });
});
