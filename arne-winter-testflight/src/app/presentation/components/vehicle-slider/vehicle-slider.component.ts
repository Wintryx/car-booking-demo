import {isPlatformBrowser} from "@angular/common";
import type {ElementRef} from "@angular/core";
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
  ViewChild,
} from "@angular/core";
import type {VehicleCard} from '../../models';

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
  /**
   * Current active card index for pagination dots.
   */
  readonly activeIndex = signal(0);
  @ViewChild("cardTrack")
  private readonly cardTrack?: ElementRef<HTMLDivElement>;
  private readonly platformId = inject(PLATFORM_ID);

  /**
   * Scroll the carousel to the previous set of cards.
   */
  scrollLeft(): void {
    this.scrollToIndex(this.activeIndex() - 1);
  }

  /**
   * Scroll the carousel to the next set of cards.
   */
  scrollRight(): void {
    this.scrollToIndex(this.activeIndex() + 1);
  }

  /**
   * Update the active index based on the current scroll position.
   */
  onTrackScroll(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const track = this.cardTrack?.nativeElement;
    if (!track) {
      return;
    }

    const step = this.getScrollStep(track);
    const nextIndex = Math.round(track.scrollLeft / step);
    const clamped = Math.max(0, Math.min(nextIndex, this.cards().length - 1));
    this.activeIndex.set(clamped);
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
   * Scroll the track to a specific card index.
   *
   * @param index Target card index.
   */
  private scrollToIndex(index: number): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const track = this.cardTrack?.nativeElement;
    if (!track) {
      return;
    }

    const step = this.getScrollStep(track);
    const clamped = Math.max(0, Math.min(index, this.cards().length - 1));
    track.scrollTo({left: clamped * step, behavior: "smooth"});
    this.activeIndex.set(clamped);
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
