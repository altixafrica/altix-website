export default function SectionIntro({ eyebrow, title, body, dark = false }) {
  return (
    <div className="max-w-2xl">
      <p className={`text-xs font-extrabold uppercase tracking-[0.2em] ${dark ? 'text-blue-300' : 'text-cobalt'}`}>{eyebrow}</p>
      <h2 className={`mt-4 text-3xl font-extrabold leading-tight tracking-[-0.06em] md:text-5xl ${dark ? 'text-white' : 'text-navy'}`}>{title}</h2>
      {body && <p className={`mt-5 max-w-xl text-base leading-8 ${dark ? 'text-slate-300' : 'text-slate-600'}`}>{body}</p>}
    </div>
  )
}
