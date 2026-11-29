import { ArrowUpRight, Instagram, Facebook, Music2, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { company } from '../../data/company'

const socials = [
  { label: 'TikTok', href: company.socials.tiktok, Icon: Music2 },
  { label: 'Facebook', href: company.socials.facebook, Icon: Facebook },
  { label: 'Instagram', href: company.socials.instagram, Icon: Instagram },
]

export default function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="site-container py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="brand-mark brand-mark-light"><span /></span>
              <span className="text-xl font-extrabold tracking-[-0.07em]">ALTIX <span className="text-xs tracking-[0.2em] text-slate-400">AFRICA</span></span>
            </div>
            <p className="mt-6 max-w-sm text-sm leading-7 text-slate-300">Possibility, Put to Work. We build technology products and deliver digital solutions that help businesses and people move forward.</p>
            <a className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-blue-300" href={`mailto:${company.email}`}>{company.email} <ArrowUpRight size={15} /></a>
            <a className="mt-3 flex items-center gap-2 text-sm font-semibold text-white hover:text-blue-300" href={company.whatsappUrl} target="_blank" rel="noreferrer"><MessageCircle size={16}/> WhatsApp: +234 810 780 8381</a>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Explore</p>
            <div className="mt-5 grid gap-3 text-sm text-slate-200">
              <Link to="/about" className="hover:text-white">About</Link>
              <Link to="/ventures" className="hover:text-white">Ventures</Link>
              <Link to="/agency" className="hover:text-white">Digital Agency</Link>
              <Link to="/careers" className="hover:text-white">Careers</Link>
              <Link to="/insights" className="hover:text-white">Insights</Link>
              <Link to="/contact" className="hover:text-white">Contact</Link>
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Follow Altix</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {socials.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" aria-label={label} title={label} className="rounded-full border border-white/15 p-3 transition hover:border-white/50 hover:bg-white/10"><Icon size={17} /></a>
              ))}
            </div>
            <p className="mt-5 text-xs leading-6 text-slate-400">Social links are currently the share URLs supplied by Altix and can be replaced with direct profile URLs later.</p>
          </div>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 md:flex-row">
          <span>© {new Date().getFullYear()} Altix Africa. All rights reserved.</span>
          <span>Built with purpose. Designed for possibility.</span>
        </div>
      </div>
    </footer>
  )
}
