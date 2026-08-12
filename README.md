# SOVRANO — Frontend

Premium luxury watches & accessories e-commerce **frontend** (Vite + React + TypeScript).
Dark, cinematic, noir-luxury aesthetic. No backend — cart and checkout are frontend-only
and ready to be wired to a real API later.

## Run

```bash
npm install
npm run dev      # http://localhost:5173  (live preview)
npm run build    # production build → dist/
npm run typecheck
```

## Routes

| Path             | Page                          |
| ---------------- | ----------------------------- |
| `/`              | Home (hero, collections, featured, brand statement) |
| `/shop`          | Full catalogue (filter: All / Watches / Accessories) |
| `/watches`       | Watches editorial             |
| `/accessories`   | Accessories editorial (sub-filters: All / Bracelets / Chains / Rings) |
| `/product/:id`   | Product details + gallery     |
| `/cart`          | Cart (localStorage)           |
| `/checkout`      | Frontend-only checkout        |
| `/about`         | About the Maison              |
| `*`              | 404                           |

## Architecture

- **Data is separated from UI.** Catalogue lives in `src/data/products.ts` (`Product` shape in
  `src/types.ts`). Replace the import with an API call later — no component changes needed.
- **Cart** in `src/context/CartContext.tsx` (localStorage-persisted, cross-tab sync, no duplicates).
- **Imagery** uses a photo registry in `src/data/images.ts`. Registered paths load real photos;
  unregistered paths render cohesive on-brand SVG art (`src/components/BrandArt.tsx`) instantly,
  with no network 404s. **To add a real photo:** drop the file in `public/images/...` and add the
  path to `REAL_PHOTOS`.

### Adding product photography
1. Save the image to `public/images/products/<id>.jpg`.
2. Add `'/images/products/<id>.jpg'` to `REAL_PHOTOS` in `src/data/images.ts`.
3. Done — it appears automatically on cards, detail pages, and cart.

## Categories
Two top-level categories only — **Watches** and **Accessories**. Bracelets / Chains / Rings are
subcategories of Accessories, surfaced as secondary filters (never primary navigation).

## Notes
- Real photography is currently supplied for the hero and both category banners. Product cards
  use the brand art system until per-product photography is added via the registry above.
- Frontend-only: no database, auth, payments, or real orders.
