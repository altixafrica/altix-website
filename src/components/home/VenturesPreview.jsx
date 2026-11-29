import { ArrowUpRight, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { products } from '../../data/products'
import SectionIntro from './SectionIntro'
import { useEffect, useState } from 'react'
import { api } from '../../api'

export default function VenturesPreview() {
  const [items, setItems] = useState(products)
  useEffect(() => { api('/products').then(setItems).catch(() => setItems(products)) }, [])
  return (
    <section className="section-space bg-mist">
      <div className="site-container">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionIntro eyebrow="01 / Our ventures" title="Products built around real needs." body="We create and develop technology products across business operations, productivity, commerce, finance and education." />
          <Link to="/ventures" className="inline-flex shrink-0 items-center gap-2 pb-2 text-sm font-extrabold text-cobalt">Explore all ventures <ArrowUpRight size={17} /></Link>
        </div>
        <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((product, index) => (
            <article key={product.id || product.name} className="group flex min-h-[270px] flex-col rounded-2xl border border-slate-200/80 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-soft">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold tracking-[0.15em] text-slate-300">{product.number || String(index + 1).padStart(2, '0')}</span>
                <span className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold ${product.status === 'Live' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>{product.status}</span>
              </div>
              <p className="mt-8 text-[10px] font-extrabold uppercase tracking-[0.18em] text-cobalt">{product.category}</p>
              <h3 className="mt-2 text-2xl font-extrabold tracking-[-0.05em] text-navy">{product.name}</h3>
              <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">{product.description}</p>
              <a href={product.href} target={product.href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold text-navy transition group-hover:text-cobalt">
                {product.name === 'DocuChat' ? 'Visit product' : 'Discover product'} <ArrowRight size={15} />
              </a>
            </article>
          ))}
        </div>
        <p className="mt-5 text-xs text-slate-500">Product availability is identified individually. Products in development are not presented as publicly launched services.</p>
      </div>
    </section>
  )
}
