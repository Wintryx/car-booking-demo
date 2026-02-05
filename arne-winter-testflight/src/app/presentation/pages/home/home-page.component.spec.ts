import {TestBed} from "@angular/core/testing";
import type {Observable} from "rxjs";
import {of} from "rxjs";
import {GetVehiclesService} from "../../../application/services/get-vehicles.service";
import type {Vehicle} from "../../../domain/entities/vehicle";
import {HomePageComponent} from "./home-page.component";

describe("HomePageComponent", (): void => {
  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [HomePageComponent],
      providers: [
        {
          provide: GetVehiclesService,
          useValue: {
            execute: (): Observable<Vehicle[]> => of<Vehicle[]>([]),
          },
        },
      ],
    }).compileComponents();
  });

  it("should create", (): void => {
    const fixture = TestBed.createComponent(HomePageComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });
});
