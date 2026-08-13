# Demo Product Images (visual-only)

These are **temporary placeholder photos** added so the storefront looks complete
and professional during visual preview. They are purely cosmetic.

## What changed

| File | Change |
| --- | --- |
| `public/images/demo/*.jpg` | 15 new local demo photos (6 watches, 3 bracelets, 3 chains, 3 rings). 4:5 portrait, dark luxury aesthetic. |
| `src/data/demoImages.ts` | **NEW** — maps each product type → demo image(s), varied by product id. |
| `src/data/images.ts` | Registers the demo paths so `hasPhoto()` treats them as loadable. |
| `src/components/ProductArt.tsx` | Shows a real/demo photo when available, with the BrandArt SVG as the final fallback. |

That's it. **No other files were modified.**

## What was NOT touched

- ❌ Product names, prices, descriptions, categories, IDs, stock — unchanged
- ❌ Supabase database / tables / records — no writes, no API calls
- ❌ Supabase Storage — nothing uploaded or overwritten
- ❌ Backend, orders, checkout, cart, admin, auth — unchanged
- ❌ Secrets committed — verified clean

## How it works

`ProductArt` is the single source of truth for product imagery (used by product
cards, the details gallery, and the cart). For each product it picks:

1. A **real photo** if one exists (a Supabase Storage URL or a registered
   `/images/...` path) — so real photography always wins.
2. Otherwise a **demo image** matching the product type.
3. If a photo ever fails to load, the on-brand BrandArt SVG is shown — so there
   are never broken-image icons.

This applies to **both** the static fallback catalogue and live API products.

## Source of the demo photos

- Watches & bracelets: AI-generated, on-brand (dark background, champagne gold).
- Rings & 2 chain variants: real product photos from web search, normalized to
  4:5 with a dark vignette to match the aesthetic.
- See `scripts/process_demo.py` for the normalization pipeline.

## How to remove the demo set later

1. Revert `src/components/ProductArt.tsx` to render `<BrandArt>` directly.
2. Remove the `...DEMO_IMAGE_PATHS` line from `src/data/images.ts`.
3. Delete `src/data/demoImages.ts` and `public/images/demo/`.
4. (Optional) delete `scripts/process_demo.py` and `scripts/verify_demo.ts`.

The site returns to the original BrandArt placeholders with no other effect.
