// Shared code, so every example stays short.
import http from 'k6/http'
import { check } from 'k6'

export const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000'

// One "user journey": create an item, read it, delete it.
export function journey() {
  const res = http.post(`${BASE_URL}/api/items`, JSON.stringify({ name: 'learn' }), {
    headers: { 'Content-Type': 'application/json' },
  })
  if (!check(res, { 'create is 201': (r) => r.status === 201 })) return

  const url = `${BASE_URL}/api/items/${res.json('id')}`
  const tags = { name: 'item by id' } // group all ids into one metric
  check(http.get(url, { tags }), { 'read is 200': (r) => r.status === 200 })
  check(http.del(url, null, { tags }), { 'delete is 204': (r) => r.status === 204 })
}
