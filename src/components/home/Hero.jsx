import { motion } from 'framer-motion'
import { ArrowDown, ArrowUpRight, MoveUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Hero() {
  return (
    <section className="hero-grid relative overflow-hidden bg-white">
      <div className="site-container relative grid min-h-[690px] items-center gap-12 py-20 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
        <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7 }}>
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.17em] text-cobalt">
            <span className="h-2 w-2 rounded-full bg-cobalt" /> An African technology company
          </div>
          <h1 className="max-w-[760px] text-[clamp(3.5rem,7vw,6.6rem)] font-extrabold leading-[.99] tracking-[-0.085em] text-navy">
            Possibility,<br /><span className="text-cobalt">Put to Work.</span>
          </h1>
          <p className="mt-8 max-w-xl text-base leading-8 text-slate-600 md:text-lg">
            We build technology products and deliver digital solutions that help businesses and people move forward.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to="/ventures" className="inline-flex items-center gap-3 rounded-full bg-cobalt px-6 py-4 text-sm font-bold text-white shadow-lg shadow-blue-700/15 transition hover:-translate-y-0.5 hover:bg-blue-700">
              Explore our ventures <ArrowUpRight size={17} />
            </Link>
            <Link to="/agency" className="inline-flex items-center gap-3 rounded-full border border-slate-200 px-6 py-4 text-sm font-bold text-navy transition hover:border-navy">
              Work with us <MoveUpRight size={16} />
            </Link>
          </div>
          <div className="mt-16 flex items-center gap-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200"><ArrowDown size={15} /></span>
            Building useful technology
          </div>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: .94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .9, delay: .15 }} className="relative mx-auto w-full max-w-[570px]">
          <div className="hero-orb absolute -right-6 -top-10 h-52 w-52 rounded-full bg-blue-100 blur-3xl" />
          <div className="relative aspect-[1/1.02] overflow-hidden rounded-[2.2rem] bg-[#F2F5FF] p-7 md:p-10">
            <div className="absolute inset-0 opacity-50" style={{backgroundImage:'linear-gradient(rgba(23,71,232,.08) 1px, transparent 1px),linear-gradient(90deg,rgba(23,71,232,.08) 1px,transparent 1px)',backgroundSize:'38px 38px'}} />
            <div className="absolute left-8 top-8 text-[10px] font-extrabold uppercase tracking-[0.22em] text-blue-400">Ideas into outcomes</div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative flex h-[74%] w-[74%] items-center justify-center">
                <div className="absolute h-full w-full rotate-45 rounded-[2.8rem] border border-blue-200/80" />
                <div className="absolute h-[78%] w-[78%] -rotate-[18deg] rounded-[2.4rem] border border-blue-300/70" />
                <div className="relative flex h-[66%] w-[66%] items-center justify-center rounded-[2rem] bg-cobalt shadow-[0_30px_80px_rgba(23,71,232,.28)]">
                  <div className="hero-symbol"><span /></div>
                </div>
                <span className="absolute -right-2 top-[18%] h-5 w-5 rounded-full bg-blue-300 shadow-lg" />
                <span className="absolute -bottom-2 left-[16%] h-3 w-3 rounded-full bg-cobalt" />
              </div>
            </div>
            <div className="absolute bottom-8 left-8 right-8 flex items-end justify-between">
              <div><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Our approach</p><p className="mt-1 text-sm font-extrabold text-navy">Think clearly. Build boldly.</p></div>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-cobalt shadow-sm"><ArrowUpRight size={18} /></span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
