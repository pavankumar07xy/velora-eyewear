"use client";
import { useCatalogue } from "@/context/DemoContext";

import { startTransition, useOptimistic, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { SlidersHorizontal, X, Search, Glasses, ChevronRight } from 'lucide-react';
import { categories, money, type Product } from '@/data/products';
import { ProductCard } from '../ProductCard';
import { Modal } from '../modal';

type FilterKey = 'category' | 'shape' | 'colour' | 'material' | 'size' | 'rim' | 'stock';
const fields: { key: FilterKey; name: string }[] = [{ key: 'category', name: 'Category' }, { key: 'shape', name: 'Frame shape' }, { key: 'colour', name: 'Frame colour' }, { key: 'material', name: 'Material' }, { key: 'size', name: 'Frame size' }, { key: 'rim', name: 'Rim type' }, { key: 'stock', name: 'Availability' }];
const values = (p: Product, key: FilterKey): string[] => key === 'colour' ? p.colours.map(c => c.name) : key === 'stock' ? [p.stock ? 'In stock' : 'Out of stock'] : [p[key]];

export default function CataloguePage({ category = 'search' }: { category?: string }) {
  const params = useSearchParams();
  const query = params.get('q') || '';
  const fresh = params.get('new') === '1';
  return <Catalogue key={`${category}:${query}:${fresh}`} category={category} query={query} fresh={fresh} />;
}

function Catalogue({ category, query, fresh }: { category: string; query: string; fresh: boolean }) {
  const products = useCatalogue();
  const router = useRouter();
  const urlParams = useSearchParams();
  const [optimisticParams, setOptimisticParams] = useOptimistic(urlParams.toString(), (_current, next: string) => next);
  const params = new URLSearchParams(optimisticParams);
  const filters = Object.fromEntries(fields.map(({ key }) => [key, params.getAll(key)])) as Record<FilterKey, string[]>;
  const priceParam = (name: string, fallback: number) => {
    const value = params.get(name);
    if (value === null || value.trim() === '') return fallback;
    const amount = Number(value);
    return Number.isFinite(amount) ? Math.max(0, Math.min(10000, amount)) : fallback;
  };
  const minPrice = priceParam('min', 0);
  const maxPrice = Math.max(minPrice, priceParam('max', 10000));
  const sort = ['featured', 'price-low', 'price-high', 'name', 'newest'].includes(params.get('sort') ?? '') ? params.get('sort')! : 'featured';
  const requestedLimit = Number(params.get('limit'));
  const limit = Number.isInteger(requestedLimit) && requestedLimit >= 12 ? Math.min(products.length, requestedLimit) : 12;
  function update(changes: Record<string, string | string[] | null>) {
    const url = new URL(window.location.href);
    for (const [key, value] of Object.entries(changes)) {
      url.searchParams.delete(key);
      if (Array.isArray(value)) value.forEach(entry => url.searchParams.append(key, entry));
      else if (value !== null) url.searchParams.set(key, value);
    }
    const queryString = url.searchParams.toString();
    startTransition(() => { setOptimisticParams(queryString); window.history.replaceState(null, '', url.pathname + (queryString ? '?' + queryString : '')); });
  }
  const [drawer, setDrawer] = useState(false);
  const config = categories.find(c => c.slug === category);
  const title = config?.name ?? (category === 'offers' ? 'The offers edit' : fresh ? 'New arrivals' : 'Find your frame');
  const base = products.filter(p => !p.archived && (!config || p.category === config.name) && (category !== 'offers' || p.originalPrice) && (!fresh || p.fresh));
  const queryWords = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const searched = base.filter(p => queryWords.every(word => `${p.name} ${p.brand} ${p.category} ${p.shape} ${p.material} ${p.colours.map(c => c.name).join(' ')}`.toLowerCase().includes(word)));
  const filtered = searched.filter(p => p.price >= minPrice && p.price <= maxPrice && fields.every(({ key }) => !filters[key]?.length || filters[key]!.some(value => values(p, key).includes(value))));
  filtered.sort((a, b) => sort === 'price-low' ? a.price - b.price : sort === 'price-high' ? b.price - a.price : sort === 'name' ? a.name.localeCompare(b.name) : sort === 'newest' ? Number(Boolean(b.fresh)) - Number(Boolean(a.fresh)) || b.id.localeCompare(a.id) : 0);
  const chips = fields.flatMap(({ key, name }) => (filters[key] ?? []).map(value => ({ key, name, value })));
  const hasPrice = minPrice > 0 || maxPrice < 10000;
  function toggle(key: FilterKey, value: string) { const current = new URLSearchParams(window.location.search).getAll(key); update({ [key]: current.includes(value) ? current.filter(v => v !== value) : [...current, value], limit: null }); }
  function clear() { update(Object.fromEntries([...fields.map(({ key }) => [key, null]), ['min', null], ['max', null], ['limit', null]])); }
  function search(event: FormEvent<HTMLFormElement>) { event.preventDefault(); const q = new FormData(event.currentTarget).get('q'); router.push(`/search?q=${encodeURIComponent(String(q || ''))}`); }
  const filterContent = <div className="filter-content"><div className="filter-heading"><strong>Refine your view</strong><button onClick={clear}>Clear all</button></div>{fields.map(({ key, name }) => <details key={key} open><summary>{name}</summary><div className="filter-options">{[...new Set(base.flatMap(p => values(p, key)))].sort().map(value => <label key={value}><input type="checkbox" checked={filters[key]?.includes(value) ?? false} onChange={() => toggle(key, value)} /><span>{value}</span></label>)}</div></details>)}<details open><summary>Price range</summary><div className="price-inputs"><label>Min ₹<input aria-label="Minimum price" type="number" min="0" max={maxPrice} value={minPrice} onChange={e => { update({ min: String(Math.max(0, Math.min(Number(e.target.value), maxPrice))), limit: null }); }} /></label><span>—</span><label>Max ₹<input aria-label="Maximum price" type="number" min={minPrice} max="10000" value={maxPrice} onChange={e => { update({ max: String(Math.max(minPrice, Math.min(Number(e.target.value), 10000))), limit: null }); }} /></label></div></details></div>;
  return <div className="section-wrap catalogue-page">
    <nav className="breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><ChevronRight size={12} /><span aria-current="page">{title}</span></nav>
    <div className="catalogue-heading"><div><p className="eyebrow">A DIFFERENT POINT OF VIEW</p><h1>{title}<em>.</em></h1><p>{config?.note ?? (category === 'offers' ? 'Explore sample price reductions. Discounts are fictional demo content.' : 'Considered shapes. Expressive details. Something that feels like you.')}</p></div><Glasses size={55} strokeWidth={.8} /></div>
    <div className="catalogue-promo"><span>YOUR NEXT PERSPECTIVE</span><p>{category === 'offers' ? 'A little more to discover. Explore the sample offers edit.' : 'Thoughtfully designed. Uniquely you. Explore the VÉLORA edit.'}</p><small>Fictional catalogue · demo prices, discounts & specifications</small></div>
    <form className="catalogue-search" onSubmit={search}><Search size={19} /><label className="sr-only" htmlFor="catalogue-query">Search the collection</label><input key={query} id="catalogue-query" name="q" type="search" defaultValue={query} placeholder="Search name, shape, colour or material" /><button type="submit">Search <ChevronRight size={15} /></button></form>
    <div className="catalogue-layout"><aside className="filter-sidebar" aria-label="Product filters">{filterContent}</aside><div className="catalogue-results"><div className="catalogue-toolbar"><p role="status">{filtered.length} {filtered.length === 1 ? 'product' : 'products'}{query && ` for “${query}”`}</p><button className="mobile-filter-trigger" onClick={() => setDrawer(true)}><SlidersHorizontal size={16} />Filters {chips.length + Number(hasPrice) > 0 && `(${chips.length + Number(hasPrice)})`}</button><label className="sort-label">Sort by<select aria-label="Sort products" value={sort} onChange={e => { update({ sort: e.target.value === 'featured' ? null : e.target.value, limit: null }); }}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name: A–Z</option><option value="newest">New arrivals</option></select></label></div>
      {(chips.length > 0 || hasPrice) && <div className="active-filters" aria-label="Active filters">{chips.map(chip => <button key={`${chip.key}:${chip.value}`} aria-label={`Remove ${chip.name}: ${chip.value}`} onClick={() => toggle(chip.key, chip.value)}>{chip.value}<X size={12} /></button>)}{hasPrice && <button onClick={() => { update({ min: null, max: null, limit: null }); }}>{money(minPrice)} – {money(maxPrice)}<X size={12} /></button>}<button onClick={clear}>Clear all</button></div>}
      <div className="catalogue-grid">{filtered.slice(0, limit).map(p => <ProductCard key={p.id} product={p} catalogue />)}</div>
      {!filtered.length && <div className="empty"><Glasses /><h2>A fresh perspective awaits.</h2><p>No products match this selection. Try another search or clear your filters.</p><button className="button primary" onClick={clear}>Clear filters</button>{query && <Link className="text-link" href="/search">Explore all products</Link>}</div>}
      {filtered.length > 0 && <div className="load-more"><p>Showing {Math.min(limit, filtered.length)} of {filtered.length} products</p>{limit < filtered.length && <button className="button primary" onClick={() => update({ limit: String(limit + 12) })}>Load more products <PlusIcon /></button>}</div>}
    </div></div>{drawer && <Modal title="Filter your collection" onClose={() => setDrawer(false)}>{filterContent}<button className="button primary full" onClick={() => setDrawer(false)}>Show {filtered.length} products</button></Modal>}
  </div>;
}
function PlusIcon() { return <span aria-hidden="true">+</span>; }
