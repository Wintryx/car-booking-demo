import {isPlatformBrowser, NgOptimizedImage} from "@angular/common";
import type {ElementRef} from "@angular/core";
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  effect,
  HostListener,
  inject,
  input,
  output,
  PLATFORM_ID,
  signal,
  ViewChild,
} from "@angular/core";
import type {VehicleCard} from "../../models";

@Component({
  selector: "app-vehicle-slider",
  standalone: true,
  templateUrl: "./vehicle-slider.component.html",
  styleUrl: "./vehicle-slider.component.css",
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    NgOptimizedImage
  ]
})
export class VehicleSliderComponent implements AfterViewInit {
  /**
   * Collection of cards rendered in the slider.
   */
  readonly cards = input.required<VehicleCard[]>();

  /**
   * Emits the selected vehicle id when a card CTA is clicked.
   */
  readonly selectVehicle = output<number>();

  /**
   * Whether the slider has enough overflow to justify navigation arrows.
   */
  readonly showArrows = signal(false);
  /**
   * Current active card index for pagination dots.
   */
  readonly activeIndex = signal(0);
  @ViewChild("cardTrack")
  private readonly cardTrack?: ElementRef<HTMLDivElement>;
  private readonly platformId = inject(PLATFORM_ID);

  /**
   * Register a reactive effect to recompute slider overflow when cards change.
   */
  constructor() {
    effect(() => {
      this.cards();
      this.updateScrollability();
    });
  }

  /**
   * Ensure the arrow visibility is computed after the view initializes.
   */
  ngAfterViewInit(): void {
    this.updateScrollability();
  }

  /**
   * Keep arrow visibility in sync with viewport changes.
   */
  @HostListener("window:resize")
  onWindowResize(): void {
    this.updateScrollability();
  }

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
   * Update arrow visibility based on total card width vs. available viewport width.
   */
  private updateScrollability(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const track = this.cardTrack?.nativeElement;
    if (!track) {
      return;
    }

    const {cardWidth, gap} = this.getCardMetrics(track);
    if (cardWidth <= 0) {
      this.showArrows.set(false);
      return;
    }

    const totalWidth = cardWidth * this.cards().length + gap * Math.max(0, this.cards().length - 1);
    this.showArrows.set(totalWidth > track.clientWidth + 1);
  }

  /**
   * Calculate the scroll step based on the first card width and gap.
   *
   * @param track Carousel track element.
   * @returns Pixel value used for scroll-by operations.
   */
  private getScrollStep(track: HTMLDivElement): number {
    const {cardWidth, gap} = this.getCardMetrics(track);
    if (cardWidth <= 0) {
      return track.clientWidth * 0.9;
    }

    return cardWidth + gap;
  }

  /**
   * Read the first card width and current column gap for sizing calculations.
   *
   * @param track Carousel track element.
   * @returns Card width and gap size in pixels.
   */
  private getCardMetrics(track: HTMLDivElement): { cardWidth: number; gap: number } {
    const card = track.querySelector<HTMLElement>(".vehicle-card");
    if (!card) {
      return {cardWidth: 0, gap: 0};
    }

    const styles = getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap || "0");
    return {cardWidth: card.getBoundingClientRect().width, gap};
  }
}
