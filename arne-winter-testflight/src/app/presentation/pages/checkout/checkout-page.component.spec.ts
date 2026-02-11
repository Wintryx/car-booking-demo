import {signal} from "@angular/core";
import {TestBed} from "@angular/core/testing";
import {ActivatedRoute, convertToParamMap} from "@angular/router";
import type {Observable} from "rxjs";
import {of} from "rxjs";

import {GetVehicleByIdService} from "@application/services/get-vehicle-by-id.service";
import type {Vehicle} from "@domain";
import {VehicleListStore} from "@presentation/state";
import {CheckoutPageComponent} from "@presentation/pages";
import {PATTERN_ERROR_MESSAGES} from "./checkout-page.models";
import {NOT_FOUND_MESSAGE} from "./checkout-page.utils";

describe("CheckoutPageComponent", (): void => {
  beforeEach(async (): Promise<void> => {
    const vehicleListStoreStub = {
      isLoading: signal(false),
      errorMessage: signal<string | null>(null),
      vehicles: signal<Vehicle[]>([]),
    };

    const vehicleByIdStub = {
      execute: (): Observable<Vehicle | null> => of<Vehicle | null>(null),
    } satisfies Pick<GetVehicleByIdService, "execute">;

    const routeStub = {
      paramMap: of(convertToParamMap({id: "999"})),
    };

    await TestBed.configureTestingModule({
      imports: [CheckoutPageComponent],
      providers: [
        {provide: VehicleListStore, useValue: vehicleListStoreStub},
        {provide: GetVehicleByIdService, useValue: vehicleByIdStub},
        {provide: ActivatedRoute, useValue: routeStub},
      ],
    }).compileComponents();
  });

  it("should create", (): void => {
    const fixture = TestBed.createComponent(CheckoutPageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it("returns a not found message when the vehicle is missing", (): void => {
    const fixture = TestBed.createComponent(CheckoutPageComponent);
    fixture.detectChanges();

    expect(fixture.componentInstance.notFoundMessage()).toBe(NOT_FOUND_MESSAGE);
  });

  it("returns required errors for empty touched fields", (): void => {
    const fixture = TestBed.createComponent(CheckoutPageComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.form.controls.firstName.markAsTouched();
    component.form.controls.firstName.setValue("");
    component.form.controls.firstName.updateValueAndValidity();

    expect(component.getFieldError("firstName")).toBe("Pflichtfeld");
  });

  it("returns pattern errors for invalid values", (): void => {
    const fixture = TestBed.createComponent(CheckoutPageComponent);
    fixture.detectChanges();

    const component = fixture.componentInstance;
    component.form.controls.houseNumber.setValue("abc");
    component.form.controls.houseNumber.markAsTouched();
    component.form.controls.houseNumber.updateValueAndValidity();

    expect(component.getFieldError("houseNumber")).toBe(PATTERN_ERROR_MESSAGES.houseNumber);
  });
});

