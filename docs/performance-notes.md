# Performance Notes (Future Enhancements)

This document collects optional performance optimizations that are not strictly required for the current scope,
but could be considered if the app grows or performance becomes a concern.

## Current Implementation Notes
- Slider images use `loading="lazy"`, `decoding="async"`, and `fetchpriority="high"` for the first card.
- This improves initial render without altering layout.

## Potential Improvements
- **Image optimization:** Switch to `NgOptimizedImage` for vehicle assets, set explicit `width`/`height`, and add `priority` for above-the-fold images.
- **Content visibility:** Use `content-visibility: auto` for long sections (e.g., compare table) to reduce initial render cost.
- **Virtualization:** If the compare table or sliders grow significantly, consider virtual scrolling for large lists.
- **Route-level prefetching:** Add a selective preloading strategy to fetch compare/checkout lazily after the home view stabilizes.
- **API payload trimming:** If the API grows, provide tailored endpoints (e.g., summary vs. details) to reduce initial payload size.
- **Memoized mapping:** Cache expensive mapping/formatting work when inputs are unchanged, especially for large datasets.
- **CSS containment:** Use `contain: layout paint` on isolated card components to limit layout recalculations.

## Notes
- These optimizations are optional and should be balanced against complexity.
- Any change must remain consistent with the SSR requirements in `readme.md`.
