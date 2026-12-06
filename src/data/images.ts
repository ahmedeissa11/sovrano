import { DEMO_IMAGE_PATHS } from './demoImages'

/**
 * Registry of image paths that currently have real photography supplied.
 *
 * ProductImage consults this to decide whether to attempt loading a photo:
 *  - listed path  → load the photo (with skeleton + art fallback on failure)
 *  - unlisted     → render the on-brand art immediately (no network request, no 404)
 *
 * As photography is generated and added to /public/images, register the path here.
 */
export const REAL_PHOTOS = new Set<string>([
  '/images/hero.jpg',
  '/images/hero-mobile.jpg',
  '/images/watches.jpg',
  '/images/accessories.jpg',
  // ── DEMO placeholders (visual-only; see src/data/demoImages.ts) ──
  ...DEMO_IMAGE_PATHS,
])

export const hasPhoto = (src: string): boolean =>
  REAL_PHOTOS.has(src) || /^https?:\/\//i.test(src)
