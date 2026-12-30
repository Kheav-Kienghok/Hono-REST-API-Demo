# hono-api-demo

A small REST API built with Hono, with a k6 load test. Data is kept in memory and resets on restart.

## Run the API

```bash
docker compose up --build     # with Docker
# or
npm install && npm run dev    # with Node.js 22
```

The API runs at `http://localhost:3000`.

## Endpoints

| Method | Path             | Action       |
|--------|------------------|--------------|
| GET    | `/health`        | Health check |
| GET    | `/api/items`     | List items   |
| GET    | `/api/items/:id` | Get one item |
| POST   | `/api/items`     | Create item  |
| PUT    | `/api/items/:id` | Update item  |
| DELETE | `/api/items/:id` | Delete item  |

```bash
curl -X POST localhost:3000/api/items \
  -H 'Content-Type: application/json' -d '{"name":"first"}'
```

## Load test

Needs [Bun](https://bun.sh) and [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/). Start the API first, then:

```bash
bun install
bun run load:smoke
bun run load
```

| Command               | Purpose                          | Time  |
|-----------------------|----------------------------------|-------|
| `bun run load:smoke`  | Check that the script works      | 30s   |
| `bun run load`        | Normal traffic (20 users)        | 3m    |
| `bun run load:stress` | Find the limit (up to 200 users) | 3m    |
| `bun run load:spike`  | Sudden burst of traffic          | 1.5m  |
| `bun run load:report` | Normal test with an HTML report  | 3m    |

Change the settings (macOS/Linux):

```bash
VUS=50 BASE_URL=http://localhost:3000 bun run load
```

New to load testing? Read [load-test/GUIDE.md](load-test/GUIDE.md) and try the examples in `load-test/examples/`.

### Pass criteria

- 95% of requests finish in under 500 ms
- Less than 1% of requests fail
- More than 99% of checks pass

The report is saved to `load-test/report.html`.
