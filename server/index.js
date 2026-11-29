import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Store } from './db.js'

const app = express()
const port = process.env.PORT || process.env.API_PORT || 4000
const production = process.env.NODE_ENV === 'production'
const jwtSecret = process.env.JWT_SECRET
const store = new Store()

if (production && (!process.env.DATABASE_URL && !process.env.GITHUB_DATA_REPO || !jwtSecret || jwtSecret.length < 32 || !process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 12)) {
  throw new Error('Production requires a database (or GitHub storage), a 32+ character JWT_SECRET, ADMIN_EMAIL, and an ADMIN_PASSWORD of at least 12 characters.')
}
const origins = (process.env.CORS_ORIGIN || 'http://localhost:5173').split(',').map((item) => item.trim()).filter(Boolean)
app.disable('x-powered-by')
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  next()
})
app.use(cors({ origin: (origin, callback) => callback(null, !origin || origins.includes(origin)) }))
app.use(express.json({ limit: '2mb' }))

const requestLimits = new Map()
function rateLimit(max, windowMs) {
  return (req, res, next) => {
    const key = `${req.ip}:${req.path}`
    const now = Date.now()
    const entry = requestLimits.get(key)
    if (!entry || entry.expires <= now) requestLimits.set(key, { count: 1, expires: now + windowMs })
    else if (++entry.count > max) return res.status(429).json({ message: 'Too many requests. Try again later.' })
    next()
  }
}

function auth(req, res, next) {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ message: 'Authentication required' })
  try {
    req.user = jwt.verify(token, jwtSecret || 'local-development-only-secret')
    next()
  } catch {
    res.status(401).json({ message: 'Invalid or expired session' })
  }
}

function admin(req, res, next) {
  auth(req, res, () => req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Administrator access required' }))
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }))

app.post('/api/auth/login', rateLimit(10, 60_000), async (req, res, next) => {
  try {
    const { email, password } = req.body || {}
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' })
    if (typeof email !== 'string' || typeof password !== 'string' || email.length > 254 || password.length > 256) return res.status(400).json({ message: 'Invalid credentials' })
    let user = await store.findUser(email)

    if (!user && store.usesDatabase) {
      const adminEmail = process.env.ADMIN_EMAIL
      if (email.toLowerCase() === adminEmail?.toLowerCase() && password === process.env.ADMIN_PASSWORD) {
        const passwordHash = await bcrypt.hash(password, 12)
        user = await store.create('users', { name: 'Altix Admin', email: adminEmail, password_hash: passwordHash, role: 'admin' })
      }
    }

    if (!user) return res.status(401).json({ message: 'Invalid credentials' })
    let valid = false
    if (store.usesDatabase) valid = await bcrypt.compare(password, user.password_hash)
    else valid = !!(process.env.LOCAL_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD) && password === (process.env.LOCAL_ADMIN_PASSWORD || process.env.ADMIN_PASSWORD) && email.toLowerCase() === (process.env.ADMIN_EMAIL || 'admin@altixafrica.com').toLowerCase()
    if (!valid) return res.status(401).json({ message: 'Invalid credentials' })
    if (user.role !== 'admin') return res.status(403).json({ message: 'Administrator access required' })

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, jwtSecret || 'local-development-only-secret', { expiresIn: '8h' })
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } })
  } catch (error) {
    next(error)
  }
})

app.get('/api/auth/me', auth, (req, res) => res.json({ user: req.user }))

for (const table of ['products', 'insights', 'careers']) {
  app.get(`/api/${table}`, async (req, res, next) => {
    try {
      const options = table === 'products' ? { published: true } : table === 'careers' ? { active: true } : {}
      res.json(await store.list(table, options))
    } catch (error) {
      next(error)
    }
  })

  app.get(`/api/admin/${table}`, admin, async (req, res, next) => {
    try {
      res.json(await store.list(table))
    } catch (error) {
      next(error)
    }
  })

  app.post(`/api/admin/${table}`, admin, async (req, res, next) => {
    try {
      res.status(201).json(await store.create(table, req.body))
    } catch (error) {
      next(error)
    }
  })

  app.put(`/api/admin/${table}/:id`, admin, async (req, res, next) => {
    try {
      const row = await store.update(table, req.params.id, req.body)
      if (!row) return res.status(404).json({ message: 'Not found' })
      res.json(row)
    } catch (error) {
      next(error)
    }
  })

  app.delete(`/api/admin/${table}/:id`, admin, async (req, res, next) => {
    try {
      await store.remove(table, req.params.id)
      res.status(204).end()
    } catch (error) {
      next(error)
    }
  })
}

app.post('/api/enquiries', rateLimit(5, 60_000), async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body || {}
    if (!name || !email || !message) return res.status(400).json({ message: 'Name, email and message are required' })
    if (![name, email, subject || '', message].every((value) => typeof value === 'string') || name.length > 160 || email.length > 254 || (subject || '').length > 300 || message.length > 10000) return res.status(400).json({ message: 'Please check the submitted information' })
    res.status(201).json(await store.create('enquiries', { name, email, subject: subject || '', message }))
  } catch (error) {
    next(error)
  }
})

app.post('/api/applications', rateLimit(5, 60_000), async (req, res, next) => {
  try {
    const { name, email, phone, position, message } = req.body || {}
    if (!name || !email) return res.status(400).json({ message: 'Name and email are required' })
    if (![name, email, phone || '', position || '', message || ''].every((value) => typeof value === 'string') || name.length > 160 || email.length > 254 || (phone || '').length > 40 || (position || '').length > 200 || (message || '').length > 10000) return res.status(400).json({ message: 'Please check the submitted information' })
    res.status(201).json(await store.create('applications', { name, email, phone: phone || '', position: position || '', message: message || '' }))
  } catch (error) {
    next(error)
  }
})

app.get('/api/admin/enquiries', admin, async (req, res, next) => {
  try { res.json(await store.list('enquiries')) } catch (error) { next(error) }
})
app.get('/api/admin/applications', admin, async (req, res, next) => {
  try { res.json(await store.list('applications')) } catch (error) { next(error) }
})

app.use((error, _req, res, _next) => {
  console.error(error)
  res.status(500).json({ message: 'Internal server error' })
})

if (production) {
  const webRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist')
  app.use(express.static(webRoot, { index: false, maxAge: '1d' }))
  app.get('*path', (req, res, next) => req.path.startsWith('/api/') ? next() : res.sendFile(path.join(webRoot, 'index.html')))
}

await store.init()
app.listen(port, '0.0.0.0', () => console.log(`Altix API listening on port ${port}`))
