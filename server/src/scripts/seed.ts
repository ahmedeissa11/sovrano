/**
 * Idempotent seed: migrates the catalogue (src/data/seedProducts.ts) into the
 * real Supabase database. Safe to run repeatedly — products are upserted by id
 * and images are replaced per product (delete + insert).
 *
 *   npm run seed
 */
import { getSupabase, isSupabaseConfigured } from '../config/supabase'
import { seedProducts } from '../data/seedProducts'

async function main() {
  if (!isSupabaseConfigured) {
    console.error('✗ Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in server/.env')
    process.exit(1)
  }

  const sb = getSupabase()
  console.log(`Seeding ${seedProducts.length} products into Supabase…`)

  let productCount = 0
  let imageCount = 0
  const errors: string[] = []

  for (const p of seedProducts) {
    const { error: productError } = await sb.from('products').upsert(
      {
        id: p.id,
        name: p.name,
        description: p.description,
        price: p.price,
        category: p.category,
        subcategory: p.subcategory ?? null,
        stock: p.stock,
        featured: p.featured,
        material: p.material ?? null,
        details: p.details ?? null,
      },
      { onConflict: 'id' },
    )
    if (productError) {
      errors.push(`${p.id}: ${productError.message}`)
      continue
    }
    productCount += 1

    // Replace images for this product.
    const { error: delError } = await sb.from('product_images').delete().eq('product_id', p.id)
    if (delError) {
      errors.push(`${p.id} (images delete): ${delError.message}`)
      continue
    }
    if (p.images.length > 0) {
      const rows = p.images.map((image_url, display_order) => ({
        product_id: p.id,
        image_url,
        display_order,
      }))
      const { error: insError } = await sb.from('product_images').insert(rows)
      if (insError) {
        errors.push(`${p.id} (images insert): ${insError.message}`)
        continue
      }
      imageCount += p.images.length
    }
  }

  console.log(`\n✓ Seeded ${productCount}/${seedProducts.length} products (${imageCount} images).`)
  if (errors.length > 0) {
    console.error(`\n✗ ${errors.length} error(s):`)
    for (const e of errors) console.error('  -', e)
    process.exit(1)
  }
  process.exit(0)
}

main().catch((err) => {
  console.error('Seed failed:', err)
  process.exit(1)
})
