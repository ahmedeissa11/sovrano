import { useMemo, useState } from 'react'
import PageHero from '../components/PageHero'
import FilterTabs from '../components/FilterTabs'
import ProductGrid from '../components/ProductGrid'
import EmptyState from '../components/EmptyState'
import Reveal from '../components/Reveal'
import { useProducts } from '../hooks/useCatalog'

type ShopFilter = 'All' | 'Watches' | 'Accessories'
type Sort = 'featured' | 'price-asc' | 'price-desc'

const SORTS: { id: Sort; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'price-asc', label: 'Price · low to high' },
  { id: 'price-desc', label: 'Price · high to low' },
]

export default function Shop() {
  const [active, setActive] = useState<ShopFilter>('All')
  const [sort, setSort] = useState<Sort>('featured')
  const products = useProducts()

  const counts = useMemo(
    () => ({
      All: products.length,
      Watches: products.filter((p) => p.category === 'Watches').length,
      Accessories: products.filter((p) => p.category === 'Accessories').length,
    }),
    [products],
  )

  const options = (['All', 'Watches', 'Accessories'] as ShopFilter[]).map((id) => ({
    id,
    label: id === 'All' ? 'All pieces' : id === 'Accessories' ? 'Jewellery' : id,
    count: counts[id],
  }))

  const list = useMemo(() => {
    const filtered =
      active === 'All' ? products : products.filter((p) => p.category === active)
    const sorted = [...filtered]
    if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price)
    if (sort === 'featured') sorted.sort((a, b) => Number(!!b.featured) - Number(!!a.featured))
    return sorted
  }, [active, products, sort])

  return (
    <div className="page-fade">
      <PageHero
        eyebrow="The catalogue"
        title="The collection"
        subtitle="Every piece in the house, gathered in one place — watches and jewellery made in measured numbers."
        image="/images/watches.jpg"
        imageAlt="WAQT watches and jewellery"
        height="md"
        meta={`${products.length} pieces`}
      />

      <div className="shop-bar">
        <div className="container shop-bar__inner">
          <Reveal>
            <FilterTabs
              options={options}
              activeId={active}
              onChange={(id) => setActive(id as ShopFilter)}
              ariaLabel="Filter products by category"
            />
          </Reveal>

          <div className="shop-bar__right">
            <p className="shop-count" aria-live="polite">
              {list.length} {list.length === 1 ? 'piece' : 'pieces'}
            </p>
            <label className="select">
              <span className="visually-hidden">Sort pieces</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
              <svg className="select__caret" viewBox="0 0 12 8" width="10" height="7" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true">
                <path d="M1 1.5 6 6.5l5-5" />
              </svg>
            </label>
          </div>
        </div>
      </div>

      <section className="section section--tight" id="shop">
        <div className="container">
          {list.length > 0 ? (
            <ProductGrid products={list} />
          ) : (
            <EmptyState
              title="Nothing to show"
              message="No pieces match this selection right now."
              actionLabel="View all pieces"
              actionTo="/shop"
            />
          )}
        </div>
      </section>
    </div>
  )
}
