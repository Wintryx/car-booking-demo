import {signal} from "@angular/core";
import {TestBed} from "@angular/core/testing";
import {RouterTestingModule} from "@angular/router/testing";

import type {Vehicle} from "@domain";
import {VehicleListStore} from "@presentation/state";
import {HomePageComponent} from "@presentation/pages";

describe("HomePageComponent", (): void => {
  const createVehicle = (overrides: Partial<Vehicle>): Vehicle => ({
    id: 1,
    sorting: 1,
    hasThreeSixty: false,
    modelText: "Rocks Electric",
    modelCode: null,
    description: "Basisbeschreibung",
    specialDescription: null,
    priceBuy: 8990,
    priceLease: null,
    compareCategories: [],
    compareEquipments: [],
    badges: [],
    images: [],
    imagesMain: [],
    additionalFees: [],
    onlineSalesUrl: null,
    ...overrides,
  });

  const vehiclesSignal = signal<Vehicle[]>([]);
  const vehicleListStoreStub = {
    isLoading: signal(false),
    errorMessage: signal<string | null>(null),
    vehicles: vehiclesSignal,
  };

  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [HomePageComponent, RouterTestingModule],
      providers: [{provide: VehicleListStore, useValue: vehicleListStoreStub}],
    }).compileComponents();
  });

  it("should create", (): void => {
    const fixture = TestBed.createComponent(HomePageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it("renders the compare link", (): void => {
    const fixture = TestBed.createComponent(HomePageComponent);
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector('a[routerLink="/compare"]');
    expect(link).toBeTruthy();
  });

  it("renders the slider when vehicles are available", (): void => {
    vehiclesSignal.set([createVehicle({id: 1})]);

    const fixture = TestBed.createComponent(HomePageComponent);
    fixture.detectChanges();

    const slider = fixture.nativeElement.querySelector("app-vehicle-slider");
    expect(slider).toBeTruthy();
  });
});
