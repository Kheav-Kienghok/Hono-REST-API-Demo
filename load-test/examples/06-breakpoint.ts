// BREAKPOINT: where is the limit?
// Here we control the request RATE, not the number of users.
// k6 keeps adding speed and stops as soon as a rule breaks.
import { journey } from './lib.ts'

export const options = {
  scenarios: {
    breakpoint: {
      executor: 'ramping-arrival-rate',
      startRate: 10, // journeys per second at the start
      timeUnit: '1s',
      preAllocatedVUs: 50,
      maxVUs: 500,
      stages: [{ duration: '2m', target: 500 }], // 1 journey = 3 requests
    },
  },
  thresholds: {
    http_req_duration: [{ threshold: 'p(95)<500', abortOnFail: true }],
    http_req_failed: [{ threshold: 'rate<0.01', abortOnFail: true }],
  },
}

export default function () {
  journey() // no sleep: the rate above sets the speed
}
