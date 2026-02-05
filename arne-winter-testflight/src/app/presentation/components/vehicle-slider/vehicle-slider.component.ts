import {isPlatformBrowser} from "@angular/common";
import type {ElementRef} from "@angular/core";
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
  PLATFORM_ID,
  ViewChild,
} from "@angular/core";

/**
 * Lightweight card model for the vehicle slider UI.
 */
export interface VehicleCard {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  priceLabel: string;
}

@Component({
  selector: "app-vehicle-slider",
  standalone: true,
  templateUrl: "./vehicle-slider.component.html",
  styleUrl: "./vehicle-slider.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VehicleSliderComponent {
  /**
   * Collection of cards rendered in the slider.
   */
  readonly cards = input.required<VehicleCard[]>();

  /**
   * Emits the selected vehicle id when a card CTA is clicked.
   */
  readonly selectVehicle = output<number>();
  @ViewChild("cardTrack")
  private readonly cardTrack?: ElementRef<HTMLDivElement>;
  private readonly platformId = inject(PLATFORM_ID);

  /**
   * Scroll the carousel to the previous set of cards.
   */
  scrollLeft(): void {
    this.scrollByDirection(-1);
  }

  /**
   * Scroll the carousel to the next set of cards.
   */
  scrollRight(): void {
    this.scrollByDirection(1);
  }

  /**
   * Emit the selected vehicle id.
   *
   * @param vehicleId Identifier of the selected card.
   */
  onSelect(vehicleId: number): void {
    this.selectVehicle.emit(vehicleId);
  }

  /**
   * Track cards by id for efficient rendering.
   *
   * @param _index List index.
   * @param card Current card.
   * @returns Stable identifier for the card.
   */
  trackById(_index: number, card: VehicleCard): number {
    return card.id;
  }

  /**
   * Scroll the track by one card width (plus gap).
   *
   * @param direction -1 for left, 1 for right.
   */
  private scrollByDirection(direction: -1 | 1): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const track = this.cardTrack?.nativeElement;
    if (!track) {
      return;
    }

    const step = this.getScrollStep(track);
    track.scrollBy({left: direction * step, behavior: "smooth"});
  }

  /**
   * Calculate the scroll step based on the first card width and gap.
   *
   * @param track Carousel track element.
   * @returns Pixel value used for scroll-by operations.
   */
  private getScrollStep(track: HTMLDivElement): number {
    const card = track.querySelector<HTMLElement>(".vehicle-card");
    if (!card) {
      return track.clientWidth * 0.9;
    }

    const styles = getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || "0");
    return card.getBoundingClientRect().width + gap;
  }
}
