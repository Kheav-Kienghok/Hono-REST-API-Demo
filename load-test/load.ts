// k6 load test for hono-api-demo.
// Note: k6 runs this file with its own engine, not with Bun or Node.
// Bun only installs the types and gives you short commands (bun run load).
import http from 'k6/http'
import { check, group, sleep } from 'k6'
import type { Options } from 'k6/options'

// Settings you can change from the terminal, e.g. VUS=50 bun run load
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000'
const VUS = Number(__ENV.VUS || 20) // VU = virtual user
const TYPE = __ENV.TYPE || 'load'

// A stage means: "over this duration, move to this many users".
const profiles = {
  // Quick check that the script and API work (30s)
  smoke: [{ duration: '30s', target: 1 }],
  // Normal expected traffic (3 minutes)
  load: [
    { duration: '30s', target: VUS }, // ramp up
    { duration: '2m', target: VUS }, // stay steady
    { duration: '30s', target: 0 }, // ramp down
  ],
  // Keep adding users to find where it gets slow (3 minutes)
  stress: [
    { duration: '1m', target: VUS * 2 },
    { duration: '1m', target: VUS * 5 },
    { duration: '1m', target: VUS * 10 },
  ],
  // Sudden burst of traffic (about 1.5 minutes)
  spike: [
    { duration: '20s', target: VUS },
    { duration: '10s', target: VUS * 10 },
    { duration: '30s', target: VUS * 10 },
    { duration: '10s', target: VUS },
    { duration: '20s', target: 0 },
  ],
}

const stages = profiles[TYPE as keyof typeof profiles]
if (!stages) throw new Error(`Unknown TYPE "${TYPE}". Use smoke, load, stress or spike.`)

export const options: Options = {
  stages,
  // Thresholds are the pass/fail rules. If one breaks, k6 exits with an error.
  thresholds: {
    // 95% of requests must finish in under 500ms (so p95 > 500ms = FAIL)
    http_req_duration: ['p(95)<500'],
    // Less than 1% of requests may fail
    http_req_failed: ['rate<0.01'],
    // More than 99% of checks must pass
    checks: ['rate>0.99'],
  },
}

const json = { 'Content-Type': 'application/json' }

// Runs once before the test: stop early if the API is not up.
export function setup() {
  const res = http.get(`${BASE_URL}/health`)
  if (res.status !== 200) throw new Error(`API is not reachable at ${BASE_URL}`)
}

// Each virtual user repeats this function until the test ends.
export default function () {
  group('health and list', () => {
    check(http.get(`${BASE_URL}/health`), { 'health is 200': (r) => r.status === 200 })
    check(http.get(`${BASE_URL}/api/items`), { 'list is 200': (r) => r.status === 200 })
  })

  group('create, read, update, delete', () => {
    const created = http.post(`${BASE_URL}/api/items`, JSON.stringify({ name: `item-${__VU}-${__ITER}` }), {
      headers: json,
    })
    if (!check(created, { 'create is 201': (r) => r.status === 201 })) return

    const url = `${BASE_URL}/api/items/${created.json('id')}`
    // "name" groups /items/1, /items/2, ... into one line in the metrics
    const tags = { name: `${BASE_URL}/api/items/:id` }

    check(http.get(url, { tags }), { 'read is 200': (r) => r.status === 200 })
    check(http.put(url, JSON.stringify({ name: 'updated' }), { headers: json, tags }), {
      'update is 200': (r) => r.status === 200,
    })
    // Delete what we created, so the in-memory store does not keep growing
    check(http.del(url, null, { tags }), { 'delete is 204': (r) => r.status === 204 })
  })

  sleep(1) // "think time": a real user pauses between actions
}
