import { useMemo, useState } from 'react'
import PageHero from '../components/PageHero'
import FilterTabs from '../components/FilterTabs'
import ProductGrid from '../components/ProductGrid'
import EmptyState from '../components/EmptyState'
import Reveal from '../components/Reveal'
import { useCategoryProducts } from '../hooks/useCatalog'
import type { AccessoryFilter } from '../types'

const SUBCATEGORIES: AccessoryFilter[] = ['All', 'Bracelets', 'Chains', 'Rings']

export default function Accessories() {
  const [active, setActive] = useState<AccessoryFilter>('All')

  const all = useCategoryProducts('Accessories')

  const options = useMemo(
    () =>
      SUBCATEGORIES.map((sub) => ({
        id: sub,
        label: sub === 'All' ? 'All' : sub,
        count: sub === 'All' ? all.length : all.filter((p) => p.subcategory === sub).length,
      })),
    [all],
  )

  const list = useMemo(
    () => (active === 'All' ? all : all.filter((p) => p.subcategory === active)),
    [all, active],
  )

  return (
    <div className="page-fade">
      <PageHero
        eyebrow="Accessories"
        title="The weight of intention."
        subtitle="Bracelets, chains, and rings shaped by hand in gold and onyx — objects of quiet authority designed to be worn and inherited."
        image="/images/accessories.jpg"
        imageAlt="SOVRANO gold accessories arranged on dark slate"
        height="lg"
        artMode="ring"
      />

      <section className="section" aria-label="Accessories collection">
        <div className="container">
          <div className="shop-toolbar">
            <Reveal>
              <FilterTabs
                options={options}
                activeId={active}
                onChange={(id) => setActive(id as AccessoryFilter)}
                ariaLabel="Filter accessories"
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
                title="Nothing here yet"
                message={`No ${active.toLowerCase()} available at the moment.`}
                actionLabel="View all accessories"
                actionTo="/accessories"
              />
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
