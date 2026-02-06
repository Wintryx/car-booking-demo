import {signal} from "@angular/core";
import {TestBed} from "@angular/core/testing";
import {RouterTestingModule} from "@angular/router/testing";

import type {Vehicle} from "@domain";
import {VehicleListStore} from "@presentation/state";
import {HomePageComponent} from "./home-page.component";

describe("HomePageComponent", (): void => {
  beforeEach(async (): Promise<void> => {
    const vehicleListStoreStub = {
      isLoading: signal(false),
      errorMessage: signal<string | null>(null),
      vehicles: signal<Vehicle[]>([]),
    };

    await TestBed.configureTestingModule({
      imports: [HomePageComponent, RouterTestingModule],
      providers: [{provide: VehicleListStore, useValue: vehicleListStoreStub}],
    }).compileComponents();
  });

  it("should create", (): void => {
    const fixture = TestBed.createComponent(HomePageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
