// SOAK: does it stay healthy for a long time? Finds memory leaks and slow decay.
// Short by default for learning. A real soak runs for hours: DURATION=2h
import { sleep } from 'k6'
import { journey } from './lib.ts'

export const options = {
  vus: 20,
  duration: __ENV.DURATION || '2m',
  thresholds: { http_req_duration: ['p(95)<500'] },
}

export default function () {
  journey()
  sleep(1)
}
