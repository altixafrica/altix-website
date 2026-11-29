import { motion } from 'framer-motion'
import { ArrowUpRight, Code2, Smartphone, Palette, Megaphone, BriefcaseBusiness, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import Hero from '../components/home/Hero'
import SectionIntro from '../components/home/SectionIntro'
import VenturesPreview from '../components/home/VenturesPreview'

const services = [
  { icon: Code2, title: 'Web & software development', text: 'Websites, web applications and tailored software built around business needs.' },
  { icon: Smartphone, title: 'Mobile applications', text: 'Thoughtful mobile experiences designed to make useful services more accessible.' },
  { icon: Palette, title: 'UI/UX, branding & design', text: 'Clear interfaces and visual identities that help organisations communicate with confidence.' },
  { icon: Megaphone, title: 'Digital growth & content', text: 'Digital marketing, social media, SEO and content production to support business growth.' },
]

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <section className="section-space border-y border-slate-100 bg-white">
          <div className="site-container grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
            <SectionIntro eyebrow="Who we are" title="A technology company focused on what comes next." />
            <div>
              <p className="text-xl font-semibold leading-9 tracking-[-0.03em] text-navy md:text-2xl">Altix Africa develops its own technology products and delivers digital solutions for organisations looking to solve problems, improve operations and create new possibilities.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/about" className="inline-flex items-center gap-2 text-sm font-extrabold text-cobalt">More about Altix <ArrowUpRight size={16} /></Link>
              </div>
            </div>
          </div>
        </section>
        <VenturesPreview />
        <section className="section-space bg-white">
          <div className="site-container">
            <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
              <SectionIntro eyebrow="02 / Digital agency" title="Digital solutions, shaped around your goals." body="Our agency works with businesses and teams to plan, design and build useful digital experiences." />
              <Link to="/agency" className="inline-flex items-center gap-2 pb-2 text-sm font-extrabold text-cobalt">Explore agency services <ArrowUpRight size={17} /></Link>
            </div>
            <div className="mt-14 grid gap-4 sm:grid-cols-2">
              {services.map(({ icon: Icon, title, text }, index) => (
                <motion.div key={title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .07 }} className="rounded-2xl border border-slate-200 p-7">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-cobalt"><Icon size={22} /></span>
                  <h3 className="mt-6 text-xl font-extrabold tracking-[-0.04em] text-navy">{title}</h3>
                  <p className="mt-3 max-w-md text-sm leading-7 text-slate-600">{text}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
        <section className="section-space bg-navy">
          <div className="site-container grid items-center gap-12 lg:grid-cols-[1fr_.75fr]">
            <SectionIntro dark eyebrow="03 / Careers" title="Build what comes next." body="We welcome thoughtful people who care about solving problems, learning continuously and building useful technology." />
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-8">
              <BriefcaseBusiness className="text-blue-300" size={28} />
              <h3 className="mt-6 text-2xl font-extrabold tracking-[-0.05em] text-white">Interested in working with Altix?</h3>
              <p className="mt-3 text-sm leading-7 text-slate-300">Explore opportunities or introduce yourself to our team.</p>
              <Link to="/careers" className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-navy transition hover:bg-blue-50">Explore careers <ArrowUpRight size={16} /></Link>
            </div>
          </div>
        </section>
        <section className="section-space bg-white">
          <div className="site-container">
            <div className="rounded-[2rem] bg-[#EEF2FF] px-7 py-14 text-center md:px-16 md:py-20">
              <Sparkles className="mx-auto text-cobalt" size={28} />
              <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.2em] text-cobalt">Possibility, Put to Work.</p>
              <h2 className="mx-auto mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-[-0.065em] text-navy md:text-5xl">Have a challenge worth solving?</h2>
              <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-slate-600">Tell us what you're working on. Let's explore how technology and thoughtful execution can move it forward.</p>
              <Link to="/contact" className="mt-8 inline-flex items-center gap-2 rounded-full bg-cobalt px-6 py-4 text-sm font-extrabold text-white transition hover:bg-blue-700">Start a conversation <ArrowUpRight size={17} /></Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
