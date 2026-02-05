/**
 * Lightweight card model for the vehicle slider UI.
 */
export interface VehicleCard {
  /** Unique identifier for routing and tracking. */
  id: number;
  /** Display name for the vehicle card. */
  title: string;
  /** Short teaser description shown under the title. */
  description: string;
  /** Absolute or public URL for the card image. */
  imageUrl: string;
  /** Alternative text for the card image. */
  imageAlt: string;
  /** CTA label rendered in the card footer. */
  priceLabel: string;
  /** Whether the 360-degree badge should be displayed. */
  hasThreeSixty: boolean;
}
