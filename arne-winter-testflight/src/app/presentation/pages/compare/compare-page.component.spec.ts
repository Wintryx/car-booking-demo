import {signal} from "@angular/core";
import {TestBed} from "@angular/core/testing";
import {Router} from "@angular/router";

import type {Vehicle} from "@domain";
import {VehicleListStore} from "@presentation/state";
import {ComparePageComponent} from "@presentation/pages";

describe("ComparePageComponent", (): void => {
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

  beforeEach(async (): Promise<void> => {
    const vehicleListStoreStub = {
      isLoading: signal(false),
      errorMessage: signal<string | null>(null),
      vehicles: signal<Vehicle[]>([
        createVehicle({id: 1, modelText: "Rocks Electric"}),
        createVehicle({id: 2, modelText: "Rocks Electric Tekno"}),
      ]),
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

  it("renders header cards and CTA buttons for each vehicle", (): void => {
    const fixture = TestBed.createComponent(ComparePageComponent);
    fixture.detectChanges();

    const titleNodes = fixture.nativeElement.querySelectorAll("h2") as NodeListOf<HTMLElement>;
    const titles = Array.from(titleNodes, (node) => (node.textContent ?? "").trim());
    expect(titles).toContain("Rocks Electric");
    expect(titles).toContain("Rocks Electric Tekno");

    const buttons = fixture.nativeElement.querySelectorAll("button");
    expect(buttons.length).toBe(2);
  });

  it("includes the purchase row with formatted prices", (): void => {
    const fixture = TestBed.createComponent(ComparePageComponent);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain("Online Kaufen");
    expect(text).toContain("ab CHF");
  });
});
