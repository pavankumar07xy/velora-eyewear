export default function CatalogueSkeleton() {
  return <div className="section-wrap catalogue-skeleton" role="status" aria-label="Loading catalogue"><div className="skeleton skeleton-title" /><div className="skeleton skeleton-banner" /><div className="catalogue-grid">{Array.from({ length: 8 }, (_, i) => <div key={i}><div className="skeleton skeleton-image" /><div className="skeleton skeleton-line" /></div>)}</div><span className="sr-only">Loading products…</span></div>;
}
