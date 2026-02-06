import {TestBed} from "@angular/core/testing";
import {By} from "@angular/platform-browser";
import {vi} from "vitest";

import type {VehicleCard} from "../../models";
import {VehicleSliderComponent} from "@presentation/components";

describe("VehicleSliderComponent", (): void => {
  const createCard = (overrides: Partial<VehicleCard>): VehicleCard => ({
    id: 1,
    title: "Rocks Electric",
    description: "Basisbeschreibung",
    imageUrl: "/uploads/img_01.avif",
    imageAlt: "Rocks Electric",
    priceLabel: "Jetzt vorbestellen",
    hasThreeSixty: false,
    ...overrides,
  });

  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [VehicleSliderComponent],
    }).compileComponents();
  });

  it("should create", (): void => {
    const fixture = TestBed.createComponent(VehicleSliderComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it("renders cards from the input", (): void => {
    const fixture = TestBed.createComponent(VehicleSliderComponent);
    fixture.componentRef.setInput("cards", [
      createCard({id: 1, title: "Rocks Electric"}),
      createCard({id: 2, title: "Rocks Electric Tekno"}),
    ]);
    fixture.detectChanges();

    const titleNodes = fixture.nativeElement.querySelectorAll("h2");
    const titles = Array.from(titleNodes).map((node) =>
      node instanceof HTMLElement ? (node.textContent ?? "").trim() : "",
    );
    expect(titles).toContain("Rocks Electric");
    expect(titles).toContain("Rocks Electric Tekno");
  });

  it("emits the selected vehicle id when CTA is clicked", (): void => {
    const fixture = TestBed.createComponent(VehicleSliderComponent);
    fixture.componentRef.setInput("cards", [createCard({id: 42})]);
    fixture.detectChanges();

    const emitSpy = vi.spyOn(fixture.componentInstance.selectVehicle, "emit");
    const card = fixture.debugElement.query(By.css(".vehicle-card"));
    expect(card).toBeTruthy();
    card!.triggerEventHandler("click");

    expect(emitSpy).toHaveBeenCalledWith(42);
  });

  it("shows the 360 badge when enabled", (): void => {
    const fixture = TestBed.createComponent(VehicleSliderComponent);
    fixture.componentRef.setInput("cards", [createCard({hasThreeSixty: true})]);
    fixture.detectChanges();

    const badge = fixture.nativeElement.querySelector("img[alt=\"360 Grad\"]");
    expect(badge).toBeTruthy();
  });
});
