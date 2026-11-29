import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, CheckCircle2, MessageCircle } from 'lucide-react'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import { products as fallbackProducts } from '../data/products'
import { company } from '../data/company'
import { api } from '../api'

const services = [
  ['Web development', 'Business websites, landing pages and web applications.'],
  ['Software development', 'Custom software and business tools built around defined workflows.'],
  ['Mobile applications', 'Mobile experiences for customer-facing and internal products.'],
  ['UI/UX and product design', 'User flows, interface design and product experience improvements.'],
  ['Branding and graphic design', 'Visual identity systems and communication assets.'],
  ['Digital marketing and social media', 'Campaign support, content planning and social channel management.'],
  ['Video and content production', 'Digital content designed for websites and social platforms.'],
  ['SEO and growth support', 'Foundational search optimisation and digital growth improvements.'],
]

function Shell({ children }) {
  return <><Navbar /><main className="site-container min-h-[58vh] py-20 md:py-28">{children}</main><Footer /></>
}

function Heading({ eyebrow, title, body }) {
  return <div className="max-w-3xl"><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cobalt">{eyebrow}</p><h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-[-0.07em] text-navy md:text-6xl">{title}</h1>{body && <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600">{body}</p>}</div>
}

function ContactActions() {
  return <div className="mt-8 flex flex-wrap gap-3"><a href={`mailto:${company.email}`} className="rounded-full bg-cobalt px-6 py-3.5 text-sm font-bold text-white">Email Altix <ArrowUpRight className="ml-2 inline" size={16} /></a><a href={company.whatsappUrl} target="_blank" rel="noreferrer" className="rounded-full border border-slate-200 px-6 py-3.5 text-sm font-bold text-navy"><MessageCircle className="mr-2 inline" size={16} /> WhatsApp us</a></div>
}

function useApiList(path, fallback) {
  const [items, setItems] = useState(fallback)
  useEffect(() => { api(path).then(setItems).catch(() => setItems(fallback)) }, [path])
  return items
}

export default function PlaceholderPage({ title }) {
  if (title === 'Our Ventures') {
    const products = useApiList('/products', fallbackProducts)
    return <Shell><Heading eyebrow="Altix Products & Ventures" title="Technology products built around real needs." body="Our portfolio includes products already available and ventures under active development. We label their status clearly." /><div className="mt-14 grid gap-4 md:grid-cols-2">{products.map((product) => <article key={product.id || product.name} className="rounded-2xl border border-slate-200 p-7"><div className="flex justify-between gap-3"><span className="text-xs font-bold uppercase tracking-wider text-cobalt">{product.category}</span><span className="text-xs font-bold text-slate-500">{product.status}</span></div><h2 className="mt-5 text-2xl font-extrabold text-navy">{product.name}</h2><p className="mt-3 text-sm leading-7 text-slate-600">{product.description}</p>{product.href && product.href.startsWith('http') && <a className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-cobalt" href={product.href} target="_blank" rel="noreferrer">Visit product <ArrowUpRight size={15} /></a>}</article>)}</div></Shell>
  }
  if (title === 'Altix Digital Agency') return <Shell><Heading eyebrow="Altix Digital Agency" title="Digital solutions shaped around your goals." body="We work with businesses, founders and teams to plan, design and build useful digital experiences." /><div className="mt-14 grid gap-4 sm:grid-cols-2">{services.map(([name, description]) => <div key={name} className="rounded-2xl border border-slate-200 p-6"><CheckCircle2 className="text-cobalt" size={20} /><h2 className="mt-4 text-lg font-extrabold text-navy">{name}</h2><p className="mt-2 text-sm leading-7 text-slate-600">{description}</p></div>)}</div><ContactActions /></Shell>
  if (title === 'About Altix Africa') return <Shell><Heading eyebrow="About Altix Africa" title="A technology company focused on what comes next." body="Altix Africa develops its own technology products and delivers digital solutions for organisations looking to solve problems, improve operations and create new possibilities." /><div className="mt-14 grid gap-5 md:grid-cols-2"><div className="rounded-2xl bg-mist p-8"><p className="text-xs font-extrabold uppercase tracking-widest text-cobalt">Our mission</p><h2 className="mt-4 text-2xl font-extrabold text-navy">Make technology useful.</h2><p className="mt-3 text-sm leading-7 text-slate-600">To develop useful technology products and deliver digital solutions that help businesses and people operate, grow and achieve more.</p></div><div className="rounded-2xl bg-navy p-8 text-white"><p className="text-xs font-extrabold uppercase tracking-widest text-blue-300">Our vision</p><h2 className="mt-4 text-2xl font-extrabold">Build for lasting impact.</h2><p className="mt-3 text-sm leading-7 text-slate-300">To build a globally recognised technology company creating impactful products, services and digital infrastructure.</p></div></div></Shell>
  if (title === 'Careers at Altix') {
    const careers = useApiList('/careers', [])
    const [status, setStatus] = useState('')
    async function apply(event) {
      event.preventDefault()
      const form = new FormData(event.currentTarget)
      try {
        await api('/applications', { method: 'POST', body: JSON.stringify(Object.fromEntries(form)) })
        setStatus('Application received. The Altix team will be in touch.')
        event.currentTarget.reset()
      } catch (error) {
        setStatus(error.message)
      }
    }
    return <Shell><Heading eyebrow="Careers" title="Build what comes next." body="We value curiosity, accountability, thoughtful execution and a willingness to learn." />{careers.length > 0 ? <div className="mt-12 grid gap-4 md:grid-cols-2">{careers.map((career) => <article key={career.id} className="rounded-2xl border border-slate-200 p-7"><p className="text-xs font-bold uppercase tracking-widest text-cobalt">{career.location}</p><h2 className="mt-3 text-xl font-extrabold text-navy">{career.title}</h2><p className="mt-3 text-sm leading-7 text-slate-600">{career.description}</p></article>)}</div> : <div className="mt-12 rounded-2xl border border-slate-200 p-8"><h2 className="text-xl font-extrabold text-navy">Introduce yourself</h2><p className="mt-3 text-sm leading-7 text-slate-600">No roles are currently published. You can still share your details and interests for future opportunities.</p></div>}<form onSubmit={apply} className="mt-10 grid gap-4 rounded-2xl bg-mist p-7 md:grid-cols-2"><input required name="name" placeholder="Full name" className="rounded-xl border border-slate-200 bg-white px-4 py-3" /><input required type="email" name="email" placeholder="Email address" className="rounded-xl border border-slate-200 bg-white px-4 py-3" /><input name="phone" placeholder="Phone number" className="rounded-xl border border-slate-200 bg-white px-4 py-3" /><input name="position" placeholder="Area or role of interest" className="rounded-xl border border-slate-200 bg-white px-4 py-3" /><textarea name="message" placeholder="Tell us about yourself" className="min-h-28 rounded-xl border border-slate-200 bg-white px-4 py-3 md:col-span-2" /><button className="w-fit rounded-full bg-cobalt px-6 py-3 text-sm font-bold text-white md:col-span-2">Submit application</button>{status && <p className="text-sm font-semibold text-navy md:col-span-2">{status}</p>}</form></Shell>
  }
  if (title === 'Insights') {
    const insights = useApiList('/insights', [])
    return <Shell><Heading eyebrow="Insights" title="Ideas, updates and perspectives." body="Product announcements, company updates and practical perspectives on technology and digital business." /><div className="mt-12 grid gap-4 md:grid-cols-2">{insights.length ? insights.map((insight) => <article key={insight.id} className="rounded-2xl border border-slate-200 p-7"><p className="text-xs font-bold uppercase tracking-widest text-cobalt">{insight.published_at ? new Date(insight.published_at).toLocaleDateString() : 'Altix update'}</p><h2 className="mt-4 text-2xl font-extrabold text-navy">{insight.title}</h2><p className="mt-3 text-sm leading-7 text-slate-600">{insight.excerpt}</p></article>) : <div className="rounded-2xl bg-mist p-8"><p className="text-sm font-semibold text-slate-600">No articles have been published yet. Updates will appear here as the insights library is established.</p></div>}</div></Shell>
  }
  if (title === 'Contact Altix Africa') {
    const [status, setStatus] = useState('')
    async function submit(event) {
      event.preventDefault()
      const form = new FormData(event.currentTarget)
      try {
        await api('/enquiries', { method: 'POST', body: JSON.stringify(Object.fromEntries(form)) })
        setStatus('Thank you. Your enquiry has been received.')
        event.currentTarget.reset()
      } catch (error) {
        setStatus(error.message)
      }
    }
    return <Shell><Heading eyebrow="Contact" title="Let's put possibility to work." body="Tell us about a project, product idea, partnership or question." /><div className="mt-12 grid gap-4 md:grid-cols-2"><a href={`mailto:${company.email}`} className="rounded-2xl border border-slate-200 p-7 hover:border-cobalt"><p className="text-xs font-bold uppercase tracking-widest text-cobalt">Email</p><h2 className="mt-3 text-xl font-extrabold text-navy">{company.email}</h2></a><a href={company.whatsappUrl} target="_blank" rel="noreferrer" className="rounded-2xl border border-slate-200 p-7 hover:border-cobalt"><p className="text-xs font-bold uppercase tracking-widest text-cobalt">WhatsApp</p><h2 className="mt-3 text-xl font-extrabold text-navy">+234 810 780 8381</h2></a></div><form onSubmit={submit} className="mt-10 grid gap-4 rounded-2xl bg-mist p-7 md:grid-cols-2"><input required name="name" placeholder="Full name" className="rounded-xl border border-slate-200 bg-white px-4 py-3" /><input required type="email" name="email" placeholder="Email address" className="rounded-xl border border-slate-200 bg-white px-4 py-3" /><input name="subject" placeholder="Subject" className="rounded-xl border border-slate-200 bg-white px-4 py-3 md:col-span-2" /><textarea required name="message" placeholder="How can Altix help?" className="min-h-36 rounded-xl border border-slate-200 bg-white px-4 py-3 md:col-span-2" /><button className="w-fit rounded-full bg-cobalt px-6 py-3 text-sm font-bold text-white md:col-span-2">Send enquiry</button>{status && <p className="text-sm font-semibold text-navy md:col-span-2">{status}</p>}</form></Shell>
  }
  return <Shell><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-cobalt">Altix Africa</p><h1 className="mt-5 max-w-3xl text-5xl font-extrabold tracking-[-0.07em] text-navy md:text-7xl">{title}</h1><p className="mt-6 max-w-xl text-base leading-8 text-slate-600">The page you're looking for isn't available.</p><Link to="/" className="mt-9 inline-flex items-center gap-2 text-sm font-extrabold text-cobalt"><ArrowLeft size={16} /> Back to home</Link></Shell>
}
