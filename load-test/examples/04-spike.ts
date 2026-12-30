// SPIKE: can it survive a sudden burst, and recover after?
import { sleep } from 'k6'
import { journey } from './lib.ts'

export const options = {
  stages: [
    { duration: '20s', target: 10 },
    { duration: '5s', target: 200 }, // sudden jump
    { duration: '20s', target: 200 },
    { duration: '5s', target: 10 }, // sudden drop
    { duration: '20s', target: 10 }, // does it recover?
  ],
  thresholds: { http_req_failed: ['rate<0.05'] },
}

export default function () {
  journey()
  sleep(1)
}
