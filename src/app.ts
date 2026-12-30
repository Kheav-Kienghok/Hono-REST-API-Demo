import { Hono } from 'hono'
import { logger } from 'hono/logger'

type Item = { id: number; name: string }

const items = new Map<number, Item>()
let nextId = 1

export const app = new Hono()
app.use(logger())

const readName = async (req: { json: () => Promise<any> }) => {
  const body = await req.json().catch(() => null)
  return typeof body?.name === 'string' && body.name.trim() ? (body.name.trim() as string) : null
}

app.get('/health', (c) => c.json({ status: 'ok' }))
app.get('/api/items', (c) => c.json([...items.values()]))

app.get('/api/items/:id', (c) => {
  const item = items.get(Number(c.req.param('id')))
  return item ? c.json(item) : c.json({ error: 'not found' }, 404)
})

app.post('/api/items', async (c) => {
  const name = await readName(c.req)
  if (!name) return c.json({ error: 'name is required' }, 400)
  const item = { id: nextId++, name }
  items.set(item.id, item)
  return c.json(item, 201)
})

app.put('/api/items/:id', async (c) => {
  const id = Number(c.req.param('id'))
  if (!items.has(id)) return c.json({ error: 'not found' }, 404)
  const name = await readName(c.req)
  if (!name) return c.json({ error: 'name is required' }, 400)
  const item = { id, name }
  items.set(id, item)
  return c.json(item)
})

app.delete('/api/items/:id', (c) =>
  items.delete(Number(c.req.param('id')))
    ? c.body(null, 204)
    : c.json({ error: 'not found' }, 404)
)
