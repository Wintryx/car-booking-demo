import {TestBed} from '@angular/core/testing';

import {ComparePageComponent} from './compare-page.component';

describe('ComparePageComponent', (): void => {
  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [ComparePageComponent],
    }).compileComponents();
  });

  it('should create', (): void => {
    const fixture = TestBed.createComponent(ComparePageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});

