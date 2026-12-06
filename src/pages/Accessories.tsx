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
        label: sub === 'All' ? 'All jewellery' : sub,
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
        eyebrow="Jewellery"
        title="The weight of intention."
        subtitle="Bracelets, chains and rings shaped in gold and onyx — objects of quiet authority, made to be worn and inherited."
        image="/images/accessories.jpg"
        imageAlt="Gold WAQT chain, signet ring and bracelet on dark slate"
        height="lg"
        artMode="ring"
        meta={`${all.length} pieces`}
      />

      <div className="shop-bar">
        <div className="container shop-bar__inner">
          <Reveal>
            <FilterTabs
              options={options}
              activeId={active}
              onChange={(id) => setActive(id as AccessoryFilter)}
              ariaLabel="Filter jewellery"
            />
          </Reveal>
          <div className="shop-bar__right">
            <p className="shop-count" aria-live="polite">
              {list.length} {list.length === 1 ? 'piece' : 'pieces'}
            </p>
          </div>
        </div>
      </div>

      <section className="section section--tight" aria-label="Jewellery collection">
        <div className="container">
          {list.length > 0 ? (
            <ProductGrid products={list} />
          ) : (
            <EmptyState
              title="Nothing here yet"
              message={`No ${active.toLowerCase()} available at the moment.`}
              actionLabel="View all jewellery"
              actionTo="/accessories"
            />
          )}
        </div>
      </section>
    </div>
  )
}
