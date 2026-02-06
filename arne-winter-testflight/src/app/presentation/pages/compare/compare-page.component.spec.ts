import {signal} from "@angular/core";
import {TestBed} from "@angular/core/testing";
import {Router} from "@angular/router";

import type {Vehicle} from "@domain";
import {VehicleListStore} from "@presentation/state";
import {ComparePageComponent} from "./compare-page.component";

describe("ComparePageComponent", (): void => {
  beforeEach(async (): Promise<void> => {
    const vehicleListStoreStub = {
      isLoading: signal(false),
      errorMessage: signal<string | null>(null),
      vehicles: signal<Vehicle[]>([]),
    };
    const routerStub: Pick<Router, "navigate"> = {
      navigate: async (): Promise<boolean> => true,
    };

    await TestBed.configureTestingModule({
      imports: [ComparePageComponent],
      providers: [
        {provide: VehicleListStore, useValue: vehicleListStoreStub},
        {provide: Router, useValue: routerStub},
      ],
    }).compileComponents();
  });

  it("should create", (): void => {
    const fixture = TestBed.createComponent(ComparePageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
