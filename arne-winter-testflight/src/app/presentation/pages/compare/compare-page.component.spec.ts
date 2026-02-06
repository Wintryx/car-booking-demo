import {signal} from "@angular/core";
import {TestBed} from "@angular/core/testing";
import {Router} from "@angular/router";

import type {CompareCategory, CompareEquipment, CompareKey, Vehicle} from "@domain";
import {VehicleListStore} from "@presentation/state";
import {ComparePageComponent} from "@presentation/pages";

describe("ComparePageComponent", (): void => {
  const createCategory = (overrides: Partial<CompareCategory>): CompareCategory => ({
    id: 1,
    sorting: null,
    categoryId: "technicalData",
    label: "Technische Daten",
    compareKeys: [],
    ...overrides,
  });

  const createKey = (overrides: Partial<CompareKey>): CompareKey => ({
    id: 1,
    key: "maxSpeed",
    sorting: null,
    ...overrides,
  });

  const createEquipment = (overrides: Partial<CompareEquipment>): CompareEquipment => ({
    id: 1,
    label: "Höchstgeschwindigkeit",
    value: "45 km/h",
    isBinary: false,
    key: "maxSpeed",
    isBinaryValue: null,
    ...overrides,
  });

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

  beforeEach(async (): Promise<void> => {
    const vehicleListStoreStub = {
      isLoading: signal(false),
      errorMessage: signal<string | null>(null),
      vehicles: vehiclesSignal,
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
    vehiclesSignal.set([
      createVehicle({id: 1, modelText: "Rocks Electric"}),
      createVehicle({id: 2, modelText: "Rocks Electric Tekno"}),
    ]);
    const fixture = TestBed.createComponent(ComparePageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it("renders header cards and CTA buttons for each vehicle", (): void => {
    vehiclesSignal.set([
      createVehicle({id: 1, modelText: "Rocks Electric"}),
      createVehicle({id: 2, modelText: "Rocks Electric Tekno"}),
    ]);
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
    vehiclesSignal.set([
      createVehicle({id: 1, modelText: "Rocks Electric"}),
      createVehicle({id: 2, modelText: "Rocks Electric Tekno"}),
    ]);
    const fixture = TestBed.createComponent(ComparePageComponent);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain("Online Kaufen");
    expect(text).toContain("ab CHF");
  });

  it("renders interior category labels with fallback mapping", (): void => {
    vehiclesSignal.set([
      createVehicle({
        id: 1,
        compareCategories: [
          createCategory({
            categoryId: "interiors",
            label: "Interieur",
            compareKeys: [createKey({key: "seatbelt"})],
          }),
        ],
        compareEquipments: [
          createEquipment({
            key: "seatbelt",
            label: "",
            isBinary: true,
            isBinaryValue: true,
            value: null,
          }),
        ],
      }),
      createVehicle({
        id: 2,
        compareCategories: [
          createCategory({
            categoryId: "interiors",
            label: "Interieur",
            compareKeys: [createKey({key: "seatbelt"})],
          }),
        ],
        compareEquipments: [
          createEquipment({
            key: "seatbelt",
            label: "",
            isBinary: true,
            isBinaryValue: false,
            value: null,
          }),
        ],
      }),
    ]);

    const fixture = TestBed.createComponent(ComparePageComponent);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain("Interieur");
    expect(text).toContain("Drei-Punkt-Sicherheitsgurt");
  });

  it("filters rows that are missing for all vehicles", (): void => {
    vehiclesSignal.set([
      createVehicle({
        id: 1,
        compareCategories: [
          createCategory({
            categoryId: "exteriors",
            label: "Exterieur",
            compareKeys: [createKey({key: "roof_rails"}), createKey({key: "spotlight"})],
          }),
        ],
        compareEquipments: [
          createEquipment({
            key: "spotlight",
            label: "LED Scheinwerfer & Blinker",
            isBinary: true,
            isBinaryValue: false,
            value: null,
          }),
        ],
      }),
      createVehicle({
        id: 2,
        compareCategories: [
          createCategory({
            categoryId: "exteriors",
            label: "Exterieur",
            compareKeys: [createKey({key: "roof_rails"}), createKey({key: "spotlight"})],
          }),
        ],
        compareEquipments: [
          createEquipment({
            key: "spotlight",
            label: "LED Scheinwerfer & Blinker",
            isBinary: true,
            isBinaryValue: false,
            value: null,
          }),
        ],
      }),
    ]);

    const fixture = TestBed.createComponent(ComparePageComponent);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain("Exterieur");
    expect(text).toContain("LED Scheinwerfer & Blinker");
    expect(text).not.toContain("Dachreling");
  });
});
