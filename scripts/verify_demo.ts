/* Verify every storefront product resolves to an existing local demo image. */
import { existsSync } from 'node:fs'
import { products as staticProducts } from '../src/data/products'
import { demoImageFor, DEMO_IMAGE_PATHS } from '../src/data/demoImages'
import { hasPhoto } from '../src/data/images'
import type { Product } from '../src/types'

function resolve(p: Product, angle?: number) {
  if (p.image && hasPhoto(p.image)) return p.image
  return demoImageFor(p, angle)
}

const root = process.cwd()
let missing = 0
console.log(`Static products: ${staticProducts.length}`)
console.log('---')
for (const p of staticProducts) {
  const primary = resolve(p)
  const exists = primary.startsWith('http') || existsSync(`${root}/public${primary}`)
  if (!exists) missing++
  // gallery angles
  const angles = [0, 1, 2].map((a) => resolve(p, a))
  const anglesOk = angles.every((a) => a.startsWith('http') || existsSync(`${root}/public${a}`))
  console.log(
    `${exists && anglesOk ? 'OK ' : 'XX '} ${p.id.padEnd(20)} [${p.category}/${p.subcategory ?? '-'}] -> ${primary}`,
  )
}
console.log('---')
console.log(`All DEMO_IMAGE_PATHS resolvable on disk:`, DEMO_IMAGE_PATHS.every((p) => existsSync(`${root}/public${p}`)))
console.log(`Missing files: ${missing}`)
process.exit(missing ? 1 : 0)
