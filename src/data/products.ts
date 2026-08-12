import type { Product } from '../types'

/**
 * SOVRANO catalogue.
 *
 * Data lives here, fully separated from UI components. When a backend exists,
 * this file can be replaced by an API call returning the same `Product` shape
 * without touching any presentation component.
 *
 * Two top-level categories only: Watches and Accessories.
 * Accessories carry a subcategory (Bracelets / Chains / Rings) used for
 * secondary filtering on the Accessories page — never as primary navigation.
 */

const GALLERY_MACROS = ['/images/gallery/macro-dial.jpg', '/images/gallery/macro-chain.jpg', '/images/gallery/macro-clasp.jpg']

export const products: Product[] = [
  // ───────────────────────────── WATCHES ─────────────────────────────
  {
    id: 'aurelius-chronograph',
    name: 'Aurelius Chronograph',
    price: 12400,
    category: 'Watches',
    description:
      'A commanding chronograph cut for the measured few. The Aurelius pairs a matte obsidian dial with a brushed champagne-gold case — restraint on the surface, mechanism beneath.',
    details: [
      'Swiss automatic chronograph movement',
      '42mm brushed champagne-gold case',
      'Sapphire crystal, anti-reflective',
      'Hand-stitched black alligator strap',
      '50m water resistance',
    ],
    image: '/images/products/aurelius-chronograph.jpg',
    gallery: ['/images/products/aurelius-chronograph.jpg', GALLERY_MACROS[0], GALLERY_MACROS[2]],
    stock: 6,
    featured: true,
    material: 'Champagne Gold · Obsidian',
  },
  {
    id: 'noire-automatic',
    name: 'Noire Automatic',
    price: 8900,
    category: 'Watches',
    description:
      'A study in shadow. The Noire lets a deep-black dial disappear into a stealth case, surfaced only by slender luminous hands and a single quiet accent at twelve.',
    details: [
      'Automatic movement, 42h power reserve',
      '40mm stealth black stainless case',
      'Sapphire crystal',
      'Integrated black calfskin strap',
      '30m water resistance',
    ],
    image: '/images/products/noire-automatic.jpg',
    gallery: ['/images/products/noire-automatic.jpg', GALLERY_MACROS[0]],
    stock: 12,
    featured: true,
    material: 'Black Steel · Onyx',
  },
  {
    id: 'regale-skeleton',
    name: 'Regale Skeleton',
    price: 18500,
    category: 'Watches',
    description:
      'Architecture laid bare. The Regale reveals its beating movement through an openworked dial, framed in polished gold — engineering presented as ornament.',
    details: [
      'Hand-finished automatic movement',
      '41mm polished gold case',
      'Sapphire crystal, front and case-back',
      'Black alligator strap with gold buckle',
      '30m water resistance',
    ],
    image: '/images/products/regale-skeleton.jpg',
    gallery: ['/images/products/regale-skeleton.jpg', GALLERY_MACROS[0], GALLERY_MACROS[1]],
    stock: 3,
    featured: true,
    material: 'Polished Gold · Openworked',
  },
  {
    id: 'monarca-dress',
    name: 'Monarca Dress',
    price: 6400,
    category: 'Watches',
    description:
      'A dress watch of quiet authority. Slim, balanced, and unfussy, the Monarca slips beneath a cuff and surfaces only when it should.',
    details: [
      'Swiss automatic movement',
      '38mm slim gold case',
      'Domed sapphire crystal',
      'Black lizard-embossed leather strap',
      '30m water resistance',
    ],
    image: '/images/products/monarca-dress.jpg',
    gallery: ['/images/products/monarca-dress.jpg', GALLERY_MACROS[0]],
    stock: 9,
    featured: true,
    material: 'Slim Gold · Midnight',
  },
  {
    id: 'eclipse-gmt',
    name: 'Eclipse GMT',
    price: 9800,
    category: 'Watches',
    description:
      'Built for those who keep two worlds. The Eclipse tracks a second timezone beneath a smoked dial — a traveller’s instrument with a noir complexion.',
    details: [
      'Automatic GMT movement',
      '42mm brushed steel case',
      'Sapphire crystal with cyclops',
      'Steel bracelet, brushed clasp',
      '100m water resistance',
    ],
    image: '/images/products/eclipse-gmt.jpg',
    gallery: ['/images/products/eclipse-gmt.jpg', GALLERY_MACROS[0]],
    stock: 7,
    material: 'Brushed Steel · Smoked',
  },
  {
    id: 'heritage-gold',
    name: 'Heritage Gold',
    price: 15200,
    category: 'Watches',
    description:
      'A modern heir. Warm gold, a clean champagne dial, and a presence earned rather than announced — the Heritage is made to be handed on.',
    details: [
      'Automatic movement',
      '40mm solid gold-tone case',
      'Sapphire crystal',
      'Brown alligator strap',
      '50m water resistance',
    ],
    image: '/images/products/heritage-gold.jpg',
    gallery: ['/images/products/heritage-gold.jpg', GALLERY_MACROS[0], GALLERY_MACROS[1]],
    stock: 4,
    material: 'Gold-Tone · Champagne',
  },

  // ──────────────────────────── BRACELETS ────────────────────────────
  {
    id: 'signet-bracelet',
    name: 'Signet Bracelet',
    price: 2200,
    category: 'Accessories',
    subcategory: 'Bracelets',
    description:
      'A heavy curb-link bracelet finished by hand. Substantial on the wrist, silent in its confidence.',
    details: ['Solid gold-tone curb links', 'Hand-polished', 'Concealed box clasp', 'Weight: 68g'],
    image: '/images/products/signet-bracelet.jpg',
    gallery: ['/images/products/signet-bracelet.jpg', GALLERY_MACROS[1]],
    stock: 10,
    featured: true,
    material: 'Gold-Tone Curb Link',
  },
  {
    id: 'milano-cuff',
    name: 'Milano Cuff',
    price: 1850,
    category: 'Accessories',
    subcategory: 'Bracelets',
    description:
      'An open cuff with a brushed satin face and polished edges — minimalism shaped to the body.',
    details: ['Brushed satin finish', 'Polished bevelled edges', 'Adjustable open form', 'Weight: 54g'],
    image: '/images/products/milano-cuff.jpg',
    gallery: ['/images/products/milano-cuff.jpg'],
    stock: 14,
    material: 'Brushed Gold-Tone',
  },
  {
    id: 'onyx-beaded',
    name: 'Onyx Beaded Bracelet',
    price: 980,
    category: 'Accessories',
    subcategory: 'Bracelets',
    description:
      'Matte black onyx beads broken by a single gold accent — understated texture for the everyday.',
    details: ['Natural black onyx', 'Single gold-tone accent bead', 'Elastic hand-knotted cord', '8mm beads'],
    image: '/images/products/onyx-beaded.jpg',
    gallery: ['/images/products/onyx-beaded.jpg'],
    stock: 20,
    material: 'Black Onyx · Gold Accent',
  },

  // ───────────────────────────── CHAINS ──────────────────────────────
  {
    id: 'cuban-chain',
    name: 'Cuban Chain',
    price: 3400,
    category: 'Accessories',
    subcategory: 'Chains',
    description:
      'The definitive statement chain. Interlocking links catch the light in sequence, heavy and deliberate.',
    details: ['Solid gold-tone Cuban links', 'Box clasp with safety', '6mm width', 'Available 20"–24"'],
    image: '/images/products/cuban-chain.jpg',
    gallery: ['/images/products/cuban-chain.jpg', GALLERY_MACROS[1]],
    stock: 8,
    featured: true,
    material: 'Gold-Tone Cuban',
  },
  {
    id: 'figaro-chain',
    name: 'Figaro Chain',
    price: 2600,
    category: 'Accessories',
    subcategory: 'Chains',
    description:
      'A refined rhythm of links — one long, three short. The Figaro reads as detail from a distance and craft up close.',
    details: ['Gold-tone Figaro links', 'Lobster clasp', '5mm width', 'Available 20"–24"'],
    image: '/images/products/figaro-chain.jpg',
    gallery: ['/images/products/figaro-chain.jpg'],
    stock: 11,
    material: 'Gold-Tone Figaro',
  },
  {
    id: 'rope-chain',
    name: 'Rope Chain',
    price: 1950,
    category: 'Accessories',
    subcategory: 'Chains',
    description:
      'Twisted strands of gold catch the light along their entire length — a quiet classic with continuous shimmer.',
    details: ['Gold-tone woven rope', 'Lobster clasp', '4mm width', 'Available 18"–22"'],
    image: '/images/products/rope-chain.jpg',
    gallery: ['/images/products/rope-chain.jpg'],
    stock: 13,
    material: 'Gold-Tone Rope',
  },

  // ────────────────────────────── RINGS ──────────────────────────────
  {
    id: 'sovereign-ring',
    name: 'Sovereign Ring',
    price: 1650,
    category: 'Accessories',
    subcategory: 'Rings',
    description:
      'A broad signet with a flat brushed face — a surface for nothing but its own weight and yours.',
    details: ['Solid gold-tone signet', 'Brushed face, polished bezel', 'Flat 18mm face', 'Available sizes 7–13'],
    image: '/images/products/sovereign-ring.jpg',
    gallery: ['/images/products/sovereign-ring.jpg', GALLERY_MACROS[2]],
    stock: 12,
    featured: true,
    material: 'Gold-Tone Signet',
  },
  {
    id: 'noir-signet-ring',
    name: 'Noir Signet Ring',
    price: 1450,
    category: 'Accessories',
    subcategory: 'Rings',
    description:
      'A blackened signet set into a gold bezel — shadow ringed by light, made for the hand that wears it quietly.',
    details: ['Blackened steel face', 'Polished gold-tone bezel', '16mm face', 'Available sizes 7–13'],
    image: '/images/products/noir-signet-ring.jpg',
    gallery: ['/images/products/noir-signet-ring.jpg'],
    stock: 9,
    material: 'Black Steel · Gold Bezel',
  },
  {
    id: 'carbon-band',
    name: 'Carbon Band',
    price: 1100,
    category: 'Accessories',
    subcategory: 'Rings',
    description:
      'A flat band with a matte carbon texture and a single fine gold inlay — restraint with one deliberate line.',
    details: ['Matte carbon-textured band', 'Fine gold-tone inlay', '6mm band', 'Available sizes 7–13'],
    image: '/images/products/carbon-band.jpg',
    gallery: ['/images/products/carbon-band.jpg'],
    stock: 16,
    material: 'Carbon · Gold Inlay',
  },
]

// ── Convenience selectors (kept here, close to the data) ──────────────

export const getProductById = (id: string | undefined): Product | undefined =>
  products.find((p) => p.id === id)

export const getFeatured = (limit?: number): Product[] => {
  const featured = products.filter((p) => p.featured)
  return typeof limit === 'number' ? featured.slice(0, limit) : featured
}

export const getByCategory = (category: Product['category']): Product[] =>
  products.filter((p) => p.category === category)

export const getRelated = (product: Product, limit = 3): Product[] =>
  products
    .filter((p) => p.id !== product.id && p.category === product.category)
    .slice(0, limit)
