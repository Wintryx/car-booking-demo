import { TestBed } from '@angular/core/testing';

import { VehicleSliderComponent } from './vehicle-slider.component';

describe('VehicleSliderComponent', (): void => {
  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [VehicleSliderComponent],
    }).compileComponents();
  });

  it('should create', (): void => {
    const fixture = TestBed.createComponent(VehicleSliderComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
