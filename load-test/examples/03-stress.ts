// STRESS: what happens above normal? Increase step by step.
import { sleep } from 'k6'
import { journey } from './lib.ts'

export const options = {
  stages: [
    { duration: '30s', target: 50 },
    { duration: '30s', target: 100 },
    { duration: '30s', target: 200 },
    { duration: '15s', target: 0 },
  ],
  thresholds: { http_req_duration: ['p(95)<500'] },
}

export default function () {
  journey()
  sleep(1)
}
