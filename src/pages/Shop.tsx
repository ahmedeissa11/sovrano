import { useMemo, useState } from 'react'
import PageHero from '../components/PageHero'
import FilterTabs from '../components/FilterTabs'
import ProductGrid from '../components/ProductGrid'
import EmptyState from '../components/EmptyState'
import Reveal from '../components/Reveal'
import { useProducts } from '../hooks/useCatalog'

type ShopFilter = 'All' | 'Watches' | 'Accessories'

export default function Shop() {
  const [active, setActive] = useState<ShopFilter>('All')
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
    label: id === 'All' ? 'All Pieces' : id,
    count: counts[id],
  }))

  const list = useMemo(
    () => (active === 'All' ? products : products.filter((p) => p.category === active)),
    [active, products],
  )

  return (
    <div className="page-fade">
      <PageHero
        eyebrow="The Catalogue"
        title="The Maison"
        subtitle="Every SOVRANO piece, gathered in one place. Watches and accessories made in measured numbers, finished by hand."
        image="/images/watches.jpg"
        imageAlt="SOVRANO luxury watches and accessories"
        height="md"
      />

      <section className="section" id="shop">
        <div className="container">
          <div className="shop-toolbar">
            <Reveal>
              <FilterTabs
                options={options}
                activeId={active}
                onChange={(id) => setActive(id as ShopFilter)}
                ariaLabel="Filter products by category"
              />
            </Reveal>
            <Reveal>
              <p className="shop-count">
                {list.length} {list.length === 1 ? 'piece' : 'pieces'}
              </p>
            </Reveal>
          </div>

          <div className="shop-grid">
            {list.length > 0 ? (
              <ProductGrid products={list} />
            ) : (
              <EmptyState
                title="Nothing to show"
                message="No pieces match this selection right now."
                actionLabel="View all"
                actionTo="/shop"
              />
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
