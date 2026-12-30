# Load testing guide

## Words to know

| Word      | Meaning |
|-----------|---------|
| VU        | Virtual user: a fake user running your script in a loop |
| Iteration | One run of the script by one VU |
| Stage     | "Over this time, move to this many VUs" |
| RPS       | Requests per second |
| p95       | 95% of requests were this fast or faster |
| Check     | Tests one response. A failure is counted, the test continues |
| Threshold | Pass/fail rule for the whole test |

## Test types

| File               | Type       | Question it answers        | Shape |
|--------------------|------------|----------------------------|-------|
| `00-basic.ts`      | Basic      | How does k6 work?          | 1 user, 5 times |
| `01-smoke.ts`      | Smoke      | Does it work?              | Tiny and short |
| `02-load.ts`       | Load       | OK on a normal day?        | Up, hold, down |
| `03-stress.ts`     | Stress     | What happens when busier?  | Steps upward |
| `04-spike.ts`      | Spike      | Survive a sudden burst?    | Jump and drop |
| `05-soak.ts`       | Soak       | Still OK after hours?      | Steady and long |
| `06-breakpoint.ts` | Breakpoint | What is the limit?         | Faster until it fails |

Run any of them with the API already started:

```bash
k6 run load-test/examples/00-basic.ts
```

Go in order, from 00 to 06. Run smoke first every time you change a script.

## Reading a result

- `✓` or `✗` next to a threshold: pass or fail.
- `http_req_duration`: response time. Look at `p(95)`, not only `avg`.
- `http_req_failed`: share of failed requests.
- `http_reqs`: total, and requests per second.
- `dropped_iterations`: k6 could not start work at the rate you asked for.

## Practice

1. In `00-basic.ts`, change `vus` to 5. What happens to the request count?
2. In `02-load.ts`, set `p(95)<1`. Watch the threshold fail.
3. In `01-smoke.ts`, expect status 200 from create in `lib.ts`. Watch checks fail, then undo it.
4. Remove `sleep(1)` in `02-load.ts`. Compare requests per second.

## Tips

- Change one thing at a time, so you know what caused the difference.
- k6 and the API on the same computer share CPU, so results are only for learning.
- A breakpoint run may finish without failing. That means the limit is higher than the test reached.
- Only test servers you own or have permission to test.
