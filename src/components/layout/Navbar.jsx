import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { navigation } from '../../data/navigation'

function Brand() {
  return (
    <Link to="/" className="flex items-center gap-3" aria-label="Altix Africa home">
      <span className="brand-mark" aria-hidden="true">
        <img src="/6092529D-A4AA-4AD0-859B-7C7CD8D2D3F4.WEBP" alt="" />
      </span>
      <span className="leading-none">
        <span className="block text-[19px] font-extrabold tracking-[-0.07em] text-navy">ALTIX</span>
        <span className="mt-1 block text-[9px] font-bold tracking-[0.28em] text-slate-500">AFRICA</span>
      </span>
    </Link>
  )
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
      <div className="site-container flex h-[78px] items-center justify-between">
        <Brand />
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Main navigation">
          {navigation.map((item) => (
            <NavLink key={item.href} to={item.href} className={({ isActive }) => `nav-link ${isActive ? 'text-cobalt' : ''}`}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <Link to="/contact" className="hidden items-center gap-2 rounded-full bg-cobalt px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 lg:inline-flex">
          Let's talk <ArrowUpRight size={16} />
        </Link>
        <button className="rounded-lg p-2 text-navy lg:hidden" onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-slate-100 bg-white px-6 py-5 lg:hidden" aria-label="Mobile navigation">
          <div className="site-container flex flex-col gap-4">
            {navigation.map((item) => (
              <NavLink key={item.href} to={item.href} onClick={() => setOpen(false)} className="py-1 text-sm font-semibold text-navy">
                {item.label}
              </NavLink>
            ))}
            <Link to="/contact" onClick={() => setOpen(false)} className="mt-2 rounded-full bg-cobalt px-5 py-3 text-center text-sm font-bold text-white">Let's talk</Link>
          </div>
        </nav>
      )}
    </header>
  )
}
