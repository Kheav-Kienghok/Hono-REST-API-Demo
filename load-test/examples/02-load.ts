// LOAD: is it fine under normal traffic? Ramp up, hold, ramp down.
import { sleep } from 'k6'
import { journey } from './lib.ts'

export const options = {
  stages: [
    { duration: '15s', target: 20 },
    { duration: '1m', target: 20 },
    { duration: '15s', target: 0 },
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
  },
}

export default function () {
  journey()
  sleep(1)
}
