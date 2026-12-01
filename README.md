# aq-rehearsal-monorepo

A small public stand-in with the shape of a common Yarn 1 workspaces monorepo.
AQ's first-week journey check uses it to rehearse such a project on a cloud
machine. There is nothing proprietary in it.

- `apps/tango`: a NestJS app (`start:dev` = `nest start --watch`, port 3000; run
  a second copy with `PORT=3001`). It forwards `/api/*` to the api.
- `apps/api`: a NestJS app on port 3080 that reads and writes MySQL, stores
  incoming webhooks (`POST /webhooks/inbound`) and lists what was synced from S3.
- `apps/webapp`: a Vite app (`serve:embed`, port 4173) that lists notes through
  a proxy to the api.
- `docker-compose.yml`: MySQL 8.4 on 127.0.0.1:3306 and MinIO (an S3 stand-in)
  on 127.0.0.1:9000.

Setup:

```sh
yarn install
yarn aq:setup && yarn aq:update-s3 --yes
```

`aq:setup` starts the stack, waits for MySQL, migrates and seeds the bucket;
`aq:update-s3` copies the bucket into `.s3-sync/`.
