import { useEffect, useState } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../../api'

export default function AdminLogin() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (localStorage.getItem('altix_admin_token')) navigate('/admin')
  }, [navigate])

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const result = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      })
      localStorage.setItem('altix_admin_token', result.token)
      localStorage.setItem('altix_admin_user', JSON.stringify(result.user))
      navigate('/admin')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-soft">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-cobalt"><ShieldCheck size={23} /></div>
        <p className="mt-7 text-xs font-extrabold uppercase tracking-[0.2em] text-cobalt">Altix Africa / Admin</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.06em] text-navy">Admin access</h1>
        <form className="mt-8 space-y-4" onSubmit={submit}>
          <label className="block text-sm font-bold text-navy">Email
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-cobalt" />
          </label>
          <label className="block text-sm font-bold text-navy">Password
            <input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-cobalt" />
          </label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-cobalt px-5 py-3.5 text-sm font-extrabold text-white disabled:opacity-60">{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
        <Link to="/" className="mt-8 inline-flex text-sm font-bold text-cobalt">Return to public website</Link>
      </div>
    </main>
  )
  return (
    <main className="flex min-h-screen items-center justify-center bg-mist px-5 py-12">
      <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-soft">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-cobalt"><ShieldCheck size={23} /></div>
        <p className="mt-7 text-xs font-extrabold uppercase tracking-[0.2em] text-cobalt">Altix Africa / Admin</p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.06em] text-navy">Admin access</h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">The admin interface is scaffolded, but authentication is not enabled yet. It must be connected to the backend before deployment.</p>
        <Link to="/" className="mt-8 inline-flex text-sm font-bold text-cobalt">Return to public website</Link>
      </div>
    </main>
  )
}
