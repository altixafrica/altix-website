import fs from 'node:fs/promises'
import path from 'node:path'
import pg from 'pg'
import bcrypt from 'bcryptjs'

const { Pool } = pg
const dataFile = path.resolve('server/data.json')
const allowedFields = {
  products: ['name', 'category', 'status', 'description', 'href', 'published'],
  insights: ['title', 'excerpt', 'body', 'published_at'],
  careers: ['title', 'location', 'description', 'active'],
  applications: ['name', 'email', 'phone', 'position', 'message'],
  enquiries: ['name', 'email', 'subject', 'message'],
  users: ['name', 'email', 'password_hash', 'role'],
}

function cleanValues(table, values) {
  if (!allowedFields[table] || !values || typeof values !== 'object' || Array.isArray(values)) throw new Error('Invalid data')
  const clean = Object.fromEntries(Object.entries(values).filter(([key]) => allowedFields[table].includes(key)))
  if (!Object.keys(clean).length) throw new Error('No valid fields provided')
  return clean
}

export class Store {
  constructor() {
    this.pool = process.env.DATABASE_URL ? new Pool({ connectionString: process.env.DATABASE_URL }) : null
    this.githubRepo = process.env.GITHUB_DATA_REPO
    this.githubToken = process.env.GITHUB_TOKEN
    this.githubPath = process.env.GITHUB_DATA_FILE || 'data.json'
    this.githubBranch = process.env.GITHUB_DATA_BRANCH || 'main'
    this.githubSha = null
    this.writeQueue = Promise.resolve()
    if ((this.githubRepo && !this.githubToken) || (!this.githubRepo && this.githubToken)) {
      throw new Error('Set both GITHUB_DATA_REPO and GITHUB_TOKEN to enable GitHub storage.')
    }
    if (this.githubRepo && this.pool) throw new Error('Choose either DATABASE_URL or GitHub storage, not both.')
  }

  get usesDatabase() { return !!this.pool }

  async githubRequest(method, body) {
    const response = await fetch(`https://api.github.com/repos/${this.githubRepo}/contents/${this.githubPath.split('/').map(encodeURIComponent).join('/')}`, {
      method,
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${this.githubToken}`,
        'X-GitHub-Api-Version': '2022-11-28',
        'Content-Type': 'application/json',
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    })
    if (response.status === 404 && method === 'GET') return null
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(`GitHub data storage failed (${response.status}): ${result.message || 'request rejected'}`)
    return result
  }

  async init() {
    if (!this.pool) {
      if (this.githubRepo) {
        const result = await this.githubRequest('GET')
        if (result) {
          this.githubSha = result.sha
          this.githubInitialData = JSON.parse(Buffer.from(result.content, 'base64').toString('utf8'))
        }
      } else {
        await fs.mkdir(path.dirname(dataFile), { recursive: true })
        try { await fs.access(dataFile) } catch {
          await fs.writeFile(dataFile, JSON.stringify({ products: [], insights: [], careers: [], applications: [], enquiries: [], users: [] }, null, 2))
        }
      }
      await this.seedLocal()
      return
    }

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'admin',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        status TEXT NOT NULL,
        description TEXT NOT NULL,
        href TEXT,
        published BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS insights (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        excerpt TEXT NOT NULL,
        body TEXT NOT NULL,
        published_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS careers (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        location TEXT NOT NULL,
        description TEXT NOT NULL,
        active BOOLEAN NOT NULL DEFAULT true,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS applications (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        position TEXT,
        message TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS enquiries (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        subject TEXT,
        message TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `)
    if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
      const existing = await this.findUser(process.env.ADMIN_EMAIL)
      if (!existing) {
        const passwordHash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 12)
        await this.create('users', {
          name: 'Altix Admin',
          email: process.env.ADMIN_EMAIL,
          password_hash: passwordHash,
          role: 'admin',
        })
      }
    }
  }

  async seedLocal() {
    const data = await this.readLocal()
    for (const table of ['products', 'insights', 'careers', 'applications', 'enquiries', 'users']) data[table] ||= []
    if (data.users.length === 0) {
      data.users.push({
        id: 1,
        name: 'Altix Admin',
        email: process.env.ADMIN_EMAIL || 'admin@altixafrica.com',
        password_hash: '',
        role: 'admin',
      })
    }
    if (data.products.length === 0) {
      data.products = [
        { id: 1, name: 'Altix Manager', category: 'Business management', status: 'Live', description: 'A practical workspace for businesses to manage products, orders, inventory and customer relationships.', href: '#contact', published: true },
        { id: 2, name: 'DocuChat', category: 'AI & productivity', status: 'Live', description: 'An AI-powered document experience that helps people interact with and understand their documents.', href: 'https://docuchat-7jap.onrender.com', published: true },
        { id: 3, name: 'Altix Eats', category: 'Commerce & logistics', status: 'In development', description: 'A campus-focused food and convenience delivery experience, starting with student communities.', href: '#contact', published: true },
        { id: 4, name: 'AltixPay', category: 'Financial technology', status: 'In development', description: 'Payment orchestration and merchant operations tools designed for African businesses.', href: '#contact', published: true },
        { id: 5, name: 'AltixEdu', category: 'Education technology', status: 'In development', description: 'School management software designed to connect school operations, educators, learners and families.', href: '#contact', published: true },
      ]
    }
    await this.writeLocal(data)
  }

  async readLocal() {
    if (this.githubRepo) {
      if (this.githubInitialData) {
        const data = this.githubInitialData
        this.githubInitialData = null
        return data
      }
      const result = await this.githubRequest('GET')
      if (!result) return { products: [], insights: [], careers: [], applications: [], enquiries: [], users: [] }
      this.githubSha = result.sha
      return JSON.parse(Buffer.from(result.content, 'base64').toString('utf8'))
    }
    return JSON.parse(await fs.readFile(dataFile, 'utf8'))
  }

  async writeLocal(data) {
    if (this.githubRepo) {
      const content = Buffer.from(JSON.stringify(data, null, 2)).toString('base64')
      const result = await this.githubRequest('PUT', {
        message: 'Update Altix website data',
        content,
        branch: this.githubBranch,
        ...(this.githubSha ? { sha: this.githubSha } : {}),
      })
      this.githubSha = result.content?.sha || result.commit?.sha || this.githubSha
      return
    }
    await fs.writeFile(dataFile, JSON.stringify(data, null, 2))
  }

  async get(table, id) {
    if (this.pool) {
      const result = await this.pool.query(`SELECT * FROM ${table} WHERE id = $1`, [id])
      return result.rows[0]
    }
    const data = await this.readLocal()
    return data[table]?.find((item) => String(item.id) === String(id))
  }

  async list(table, options = {}) {
    if (this.pool) {
      const publishedOnly = options.published
      const activeOnly = options.active
      let query = `SELECT * FROM ${table}`
      const clauses = []
      if (publishedOnly) clauses.push('published = true')
      if (activeOnly) clauses.push('active = true')
      if (clauses.length) query += ` WHERE ${clauses.join(' AND ')}`
      query += ' ORDER BY id DESC'
      const result = await this.pool.query(query)
      return result.rows
    }
    const data = await this.readLocal()
    let rows = data[table] || []
    if (options.published) rows = rows.filter((row) => row.published !== false)
    if (options.active) rows = rows.filter((row) => row.active !== false)
    return [...rows].reverse()
  }

  async create(table, values) {
    values = cleanValues(table, values)
    if (!this.pool) return this.serializeWrite(async () => {
      const data = await this.readLocal()
      const row = { id: (data[table]?.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) || 0) + 1, ...values }
      data[table].push(row)
      await this.writeLocal(data)
      return row
    })
    if (this.pool) {
      const keys = Object.keys(values)
      const columns = keys.join(', ')
      const placeholders = keys.map((_, index) => `$${index + 1}`).join(', ')
      const result = await this.pool.query(
        `INSERT INTO ${table} (${columns}) VALUES (${placeholders}) RETURNING *`,
        keys.map((key) => values[key]),
      )
      return result.rows[0]
    }
  }

  async update(table, id, values) {
    values = cleanValues(table, values)
    if (!this.pool) return this.serializeWrite(async () => {
      const data = await this.readLocal()
      const index = data[table].findIndex((item) => String(item.id) === String(id))
      if (index === -1) return null
      data[table][index] = { ...data[table][index], ...values }
      await this.writeLocal(data)
      return data[table][index]
    })
    if (this.pool) {
      const keys = Object.keys(values)
      const assignments = keys.map((key, index) => `${key} = $${index + 1}`).join(', ')
      const result = await this.pool.query(
        `UPDATE ${table} SET ${assignments} WHERE id = $${keys.length + 1} RETURNING *`,
        [...keys.map((key) => values[key]), id],
      )
      return result.rows[0]
    }
  }

  async remove(table, id) {
    if (!this.pool) return this.serializeWrite(async () => {
      const data = await this.readLocal()
      data[table] = data[table].filter((item) => String(item.id) !== String(id))
      await this.writeLocal(data)
    })
    if (this.pool) {
      await this.pool.query(`DELETE FROM ${table} WHERE id = $1`, [id])
      return
    }
  }

  serializeWrite(operation) {
    const next = this.writeQueue.then(operation)
    this.writeQueue = next.catch(() => {})
    return next
  }

  async findUser(email) {
    if (this.pool) {
      const result = await this.pool.query('SELECT * FROM users WHERE email = $1', [email])
      return result.rows[0]
    }
    const data = await this.readLocal()
    return data.users.find((user) => user.email.toLowerCase() === email.toLowerCase())
  }
}
