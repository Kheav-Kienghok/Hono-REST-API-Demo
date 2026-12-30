// SMOKE: does it work at all? Very few users, short time.
import { sleep } from 'k6'
import { journey } from './lib.ts'

export const options = {
  vus: 2,
  duration: '30s',
  thresholds: { checks: ['rate==1'] }, // every check must pass
}

export default function () {
  journey()
  sleep(1)
}
