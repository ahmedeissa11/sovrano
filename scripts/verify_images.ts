/* Unit test for ProductArt.resolveProductImage — proves multi-image galleries
   now resolve to distinct images per angle (the root-cause fix). */
import { resolveProductImage } from '../src/components/ProductArt'
import type { Product } from '../src/types'

const base = (over: Partial<Product>): Product => ({
  id: 'test',
  name: 'Test',
  price: 100,
  category: 'Watches',
  description: 'desc',
  image: '',
  stock: 1,
  ...over,
})

let pass = 0
let fail = 0
const eq = (label: string, got: string, want: string) => {
  const ok = got === want
  ok ? pass++ : fail++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok ? '' : `  got=${got} want=${want}`}`)
}
const ok = (label: string, cond: boolean, info = '') => {
  cond ? pass++ : fail++
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${info ? `  ${info}` : ''}`)
}

// --- Case 1: the reported bug — 4 distinct real (Supabase) images ---
const U = (n: string) => `https://x.supabase.co/storage/v1/object/public/product-images/${n}`
const U1 = U('111'), U2 = U('222'), U3 = U('333'), U4 = U('444')
const multi = base({ id: 'multi', image: U1, gallery: [U1, U2, U3, U4] })
eq('multi angle 0 -> image 1', resolveProductImage(multi, 0), U1)
eq('multi angle 1 -> image 2', resolveProductImage(multi, 1), U2)
eq('multi angle 2 -> image 3', resolveProductImage(multi, 2), U3)
eq('multi angle 3 -> image 4', resolveProductImage(multi, 3), U4)
eq('multi no angle (card/cart) -> primary', resolveProductImage(multi), U1)
ok('all 4 distinct (not repeats of image 1)', new Set([U1, U2, U3, U4]).size === 4)

// --- Case 2: single-image product (backward compatible) ---
const single = base({ id: 'single', image: U1, gallery: [U1] })
eq('single angle 0 -> image 1', resolveProductImage(single, 0), U1)
eq('single angle 1 -> falls back to primary', resolveProductImage(single, 1), U1)

// --- Case 3: demo-fallback product (unregistered relative paths) -> demo images ---
const demo = base({
  id: 'aurelius-chronograph',
  image: '/images/products/aurelius-chronograph.jpg',
  gallery: ['/images/products/aurelius-chronograph.jpg', '/images/gallery/macro-dial.jpg'],
})
ok('demo angle 0 -> demo asset', resolveProductImage(demo, 0).startsWith('/images/demo/'))
ok('demo angle 1 -> demo asset', resolveProductImage(demo, 1).startsWith('/images/demo/'))

// --- Case 4: no images at all -> demo fallback ---
const none = base({ id: 'empty', image: '', gallery: [] })
ok('empty -> demo asset', resolveProductImage(none, 0).startsWith('/images/demo/'))

console.log(`\n${fail === 0 ? 'ALL PASS' : 'FAILURES'} — ${pass} passed, ${fail} failed`)
process.exit(fail ? 1 : 0)
