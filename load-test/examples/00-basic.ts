// The smallest k6 test: 1 user, 5 requests.
import http from 'k6/http'
import { check, sleep } from 'k6'
import { BASE_URL } from './lib.ts'

export const options = { vus: 1, iterations: 5 }

export default function () {
  const res = http.get(`${BASE_URL}/health`)
  check(res, { 'status is 200': (r) => r.status === 200 })
  sleep(1)
}
