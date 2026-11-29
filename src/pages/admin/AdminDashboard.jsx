import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Plus, Trash2, Save } from 'lucide-react'
import { api } from '../../api'

const tabs = [
  { key: 'products', label: 'Products', fields: [
    ['name', 'Name'], ['category', 'Category'], ['status', 'Status'], ['description', 'Description'], ['href', 'Link'],
  ] },
  { key: 'insights', label: 'Insights', fields: [
    ['title', 'Title'], ['excerpt', 'Excerpt'], ['body', 'Article body'], ['published_at', 'Published date'],
  ] },
  { key: 'careers', label: 'Careers', fields: [
    ['title', 'Title'], ['location', 'Location'], ['description', 'Description'],
  ] },
]

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('products')
  const [rows, setRows] = useState([])
  const [draft, setDraft] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  async function load(selected = tab) {
    setLoading(true)
    setError('')
    try {
      setRows(await api(`/admin/${selected}`))
    } catch (requestError) {
      if (requestError.message === 'Authentication required' || requestError.message === 'Invalid or expired session') {
        localStorage.removeItem('altix_admin_token')
        navigate('/admin/login')
        return
      }
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!localStorage.getItem('altix_admin_token')) {
      navigate('/admin/login')
      return
    }
    load(tab)
  }, [tab])

  const currentTab = tabs.find((item) => item.key === tab)

  function newDraft() {
    setDraft(Object.fromEntries(currentTab.fields.map(([key]) => [key, tab === 'careers' ? (key === 'active' ? true : '') : ''])))
  }

  async function save(event) {
    event.preventDefault()
    try {
      if (draft.id) await api(`/admin/${tab}/${draft.id}`, { method: 'PUT', body: JSON.stringify(draft) })
      else await api(`/admin/${tab}`, { method: 'POST', body: JSON.stringify(draft) })
      setDraft(null)
      await load(tab)
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this item?')) return
    await api(`/admin/${tab}/${id}`, { method: 'DELETE' })
    await load(tab)
  }

  function logout() {
    localStorage.removeItem('altix_admin_token')
    localStorage.removeItem('altix_admin_user')
    navigate('/admin/login')
  }

  return (
    <main className="min-h-screen bg-mist">
      <header className="border-b border-slate-200 bg-white">
        <div className="site-container flex h-20 items-center justify-between">
          <div><p className="text-xs font-extrabold uppercase tracking-widest text-cobalt">Altix Africa</p><h1 className="mt-1 text-xl font-extrabold text-navy">Content management</h1></div>
          <button onClick={logout} className="inline-flex items-center gap-2 text-sm font-bold text-slate-600"><LogOut size={17} /> Sign out</button>
        </div>
      </header>
      <div className="site-container py-10">
        <div className="flex flex-wrap gap-2 border-b border-slate-200">
          {tabs.map((item) => <button key={item.key} onClick={() => { setDraft(null); setTab(item.key) }} className={`px-4 py-3 text-sm font-bold ${tab === item.key ? 'border-b-2 border-cobalt text-cobalt' : 'text-slate-500'}`}>{item.label}</button>)}
          <button onClick={() => { setDraft(null); setTab('enquiries') }} className={`px-4 py-3 text-sm font-bold ${tab === 'enquiries' ? 'border-b-2 border-cobalt text-cobalt' : 'text-slate-500'}`}>Enquiries</button>
          <button onClick={() => { setDraft(null); setTab('applications') }} className={`px-4 py-3 text-sm font-bold ${tab === 'applications' ? 'border-b-2 border-cobalt text-cobalt' : 'text-slate-500'}`}>Applications</button>
        </div>

        {error && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        {['enquiries', 'applications'].includes(tab) ? (
          <Inbox type={tab} />
        ) : (
          <>
            <div className="mt-8 flex justify-end">
              <button onClick={newDraft} className="inline-flex items-center gap-2 rounded-xl bg-cobalt px-4 py-3 text-sm font-bold text-white"><Plus size={16} /> New {currentTab.label.slice(0, -1)}</button>
            </div>
            {draft && <form onSubmit={save} className="mt-5 grid gap-4 rounded-2xl border border-slate-200 bg-white p-6">
              {currentTab.fields.map(([key, label]) => (
                <label key={key} className="block text-sm font-bold text-navy">{label}
                  {key === 'description' || key === 'body' || key === 'excerpt'
                    ? <textarea required value={draft[key] || ''} onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} className="mt-2 min-h-28 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-cobalt" />
                    : <input required={key !== 'href'} type={key === 'published_at' ? 'datetime-local' : 'text'} value={draft[key] || ''} onChange={(event) => setDraft({ ...draft, [key]: event.target.value })} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-cobalt" />}
                </label>
              ))}
              {tab === 'products' && <label className="flex items-center gap-3 text-sm font-bold text-navy"><input type="checkbox" checked={draft.published !== false} onChange={(event) => setDraft({ ...draft, published: event.target.checked })} /> Published</label>}
              {tab === 'careers' && <label className="flex items-center gap-3 text-sm font-bold text-navy"><input type="checkbox" checked={draft.active !== false} onChange={(event) => setDraft({ ...draft, active: event.target.checked })} /> Active</label>}
              <button className="inline-flex w-fit items-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-bold text-white"><Save size={16} /> Save</button>
            </form>}
            <div className="mt-5 space-y-3">
              {loading ? <p className="text-sm text-slate-500">Loading...</p> : rows.map((row) => (
                <article key={row.id} className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">
                  <button onClick={() => setDraft(row)} className="text-left">
                    <h2 className="font-extrabold text-navy">{row.name || row.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">{row.category || row.location || row.status || row.published_at || ''}</p>
                  </button>
                  <button onClick={() => remove(row.id)} aria-label="Delete" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={18} /></button>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  )
}

function Inbox({ type }) {
  const [rows, setRows] = useState([])
  useEffect(() => { api(`/admin/${type}`).then(setRows).catch(() => setRows([])) }, [type])
  return <div className="mt-8 space-y-3">{rows.length === 0 && <p className="text-sm text-slate-500">No submissions yet.</p>}{rows.map((row) => <article key={row.id} className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-extrabold text-navy">{row.name}</h2><p className="mt-1 text-sm font-semibold text-cobalt">{row.email}</p>{row.subject && <p className="mt-2 text-sm text-slate-700">{row.subject}</p>}<p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">{row.message}</p></article>)}</div>
}
