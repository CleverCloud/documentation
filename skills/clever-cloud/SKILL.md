---
name: clever-cloud
description: Write code and configuration that run well on the Platform as a Service (PaaS) of Clever Cloud, a European cloud service provider (CSP). Use when you create, change, or review an application hosted on Clever Cloud, or about to be, and the work touches its port, uploaded files, database connection or migrations, scheduled jobs, background workers, health check, build command, Dockerfile, or Cellar (S3) storage. Signs of such a project are a .clever.json file, a clevercloud/ folder, or variables starting with CC_, POSTGRESQL_ADDON_, or CELLAR_ADDON_. To run commands, such as a deployment, also use the clever-tools skill.
license: Apache-2.0
metadata:
  author: CleverCloud
---

# Clever Cloud

This skill holds what the code of an application must respect on Clever Cloud, and the mistakes that only show once deployed. The details are in the documentation, whose pages exist in Markdown. Fetch the page linked in a section before you rely on something this skill doesn't say, such as another variable or runtime.

Settings are environment variables of the application, not files of the repository. Give the user the `clever env set` commands your change needs, and run them only if they agree. Never write a secret in the repository.

## How an application runs

- Each deployment or restart starts **new instances** (virtual machines) from a commit, then deletes the old ones. The application gets its environment variables at that moment: a new value needs a restart.
- The local disk is **temporary**: files written by the application disappear with the instance.
- An application can have **several instances**, and old and new ones run together for a few minutes during a deployment. Code must support several copies of itself: no session, lock, or counter in memory.
- `INSTANCE_NUMBER` is `0` on the first instance, `1` on the second. During a deployment, both the old and the new instances count from `0`.
- The load balancer ends requests after 180 seconds. Move longer work to a [worker](https://www.clever.cloud/developers/doc/manage/workers/index.html.md) or a [Clever Task](https://www.clever.cloud/developers/doc/deploy/tasks/index.html.md), an application that runs a command and stops.

## Port

If the application starts its own HTTP server, listen on `0.0.0.0` and on the port in `PORT`. Clever Cloud sets it to `8080`: don't set it yourself, with these exceptions:

- A [Request Flow](https://www.clever.cloud/developers/doc/manage/request-flow/index.html.md) middleware, such as Varnish, runs in front of the application: set `PORT=9000`, and change any port written in a command
- `CC_RUN_COMMAND` replaces the server of a Python application without uv: set `PORT=9000`, and write `9000` in the command, which runs without a shell
- A Docker container listens on another port: see [Docker](#docker)

PHP, Ruby, Static, and Python with `CC_PYTHON_MODULE` get their web server started by Clever Cloud: don't start one or choose its port. Ruby still needs `puma` in its `Gemfile`, and Python needs its server in `requirements.txt`, except uWSGI.

[Varnish](https://www.clever.cloud/developers/doc/manage/request-flow/varnish/index.html.md) is built in: a `clevercloud/varnish.vcl` file is enough to enable it. Write only the caching rules in this file: Clever Cloud adds the backend, and a `vcl 4.0;` line if the file has no version. Start it with `vcl 4.1;` if your rules need it.

## Build

Each runtime builds the application in its own way. Read [its page](https://www.clever.cloud/developers/doc/deploy/applications/index.html.md) when you prepare a first deployment. Common surprises:

| Runtime             | What to know                                                                                                                                                               |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Java                | Set the JAR to start in `CC_JAR_PATH`, such as `target/*.jar`, which must match a single file                                                                              |
| Node.js             | The `build` script isn't run: set `CC_POST_BUILD_HOOK="npm run build"`. Clever Cloud ignores `.nvmrc`: set `CC_NODE_VERSION`                                               |
| Node.js             | pnpm and Bun always skip `devDependencies`, and npm does with `NODE_ENV=production`. Set `CC_NODE_DEV_DEPENDENCIES=install` if the build needs them, such as `typescript`  |
| PHP                 | Laravel and Symfony need `CC_WEBROOT=/public`                                                                                                                              |
| Python with pip     | Set `CC_PYTHON_MODULE=app:app`. uWSGI is the default: for FastAPI, set `CC_PYTHON_BACKEND=uvicorn` and add `uvicorn` to `requirements.txt`                                 |
| Python with uv      | Needs `uv.lock` and `CC_PYTHON_UV_RUN_COMMAND`, such as `uv run --no-dev uvicorn app:app --host 0.0.0.0 --port 8080`. It runs without a shell: `$PORT` isn't replaced      |
| Rust                | Commit `Cargo.lock`: the build fails without it                                                                                                                            |
| Static site or Vite | Use the `static` type, with `CC_BUILD_COMMAND="npm ci && npm run build"` and `CC_WEBROOT=/dist`. For client-side routes, also set `SERVER_FALLBACK_PAGE=./dist/index.html` |

A restart can reuse the build of the same commit. After a change to a variable read during the build, such as `VITE_API_URL`, the user must rebuild with `clever restart --without-cache`.

In a monorepo, `CC_APP_FOLDER` sets the folder of the application. Hooks, workers, `CC_RUN_COMMAND`, and the `clevercloud/` folder still use the root of the repository: start these commands with `cd <folder> &&`. The exception is `CC_RUN_COMMAND` for a Python application without uv, which starts in `CC_APP_FOLDER`, without a shell.

## Databases and other add-ons

A linked add-on gives its credentials in variables with its own names, such as `POSTGRESQL_ADDON_URI`, `MYSQL_ADDON_URI`, or `REDIS_URL`. If the code expects `DATABASE_URL`, don't copy the value into a new variable: it would become wrong when the database moves. Read the add-on variable in the code:

```js
const databaseUrl = process.env.DATABASE_URL ?? process.env.POSTGRESQL_ADDON_URI;
```

Each process needs this mapping: a migration tool started by a hook doesn't see what the application does in its own code.

Each instance opens its own connections, and the old instances keep theirs during a deployment. Size the connection pool for all of them, under the limit of the database plan.

## Migrations

A [pre-run hook](https://www.clever.cloud/developers/doc/manage/build-hooks/index.html.md), `CC_PRE_RUN_HOOK`, runs at each start, on every instance. Don't use a build hook for migrations: a deployment from the build cache skips it. Commit a script that only works on the first instance:

```bash
#!/bin/bash
# clevercloud/migrate.sh
set -e
if [ "$INSTANCE_NUMBER" = "0" ]; then
  cd "$APP_HOME/$CC_APP_FOLDER"
  export DATABASE_URL="${DATABASE_URL:-$POSTGRESQL_ADDON_URI}"
  npx --no -- prisma migrate deploy
fi
```

```bash
clever env set CC_PRE_RUN_HOOK "bash clevercloud/migrate.sh"
```

- `--no` stops `npx` from downloading another version of the tool when it's missing: keep `prisma` in `dependencies`
- The migration runs again at each restart: it must be safe to repeat, as with tools that record the migrations already done
- The other instances don't wait for it, and the old version of the code still runs: add columns first, remove them in a later deployment
- A hook that exits with an error stops the deployment. Write conditions with `if`: `[ … ] && command` returns an error when the test is false

## Scheduled jobs

Commit a [`clevercloud/cron.json`](https://www.clever.cloud/developers/doc/manage/cron/index.html.md) file, an array of crontab lines:

```json
[
  "CRON_TZ=Europe/Paris",
  "0 9 * * 1-5 $ROOT/crons/send-report.sh"
]
```

```bash
#!/bin/bash -l
# crons/send-report.sh, committed as executable
if [ "$INSTANCE_NUMBER" != "0" ]; then exit 0; fi
cd "$APP_HOME" || exit 1
node scripts/send-report.js
```

- Times are in UTC without the `CRON_TZ` line
- Write `$ROOT`, not `${ROOT}`, and call the script by its path, not with `bash`: `-l` loads the environment variables and the tools of the runtime
- One invalid line disables all the jobs, and the deployment still succeeds
- Every instance runs every job, hence the test. A job can still run twice during a deployment. If it must run once, such as an email to customers, record each run in the database
- Clever Cloud doesn't catch up on the runs missed while the application was stopped

## Background workers

Set a [worker](https://www.clever.cloud/developers/doc/manage/workers/index.html.md) in `CC_WORKER_COMMAND`, or several in `CC_WORKER_COMMAND_0`, `CC_WORKER_COMMAND_1`, and so on. The command must stay in the foreground, without `&`. Each instance runs its own copy, so use a queue that gives a job to a single consumer. An instance doesn't wait for its workers when it stops: handle `SIGTERM`, acknowledge a job once it's done, and make it safe to run twice.

## Files

- **[Cellar](https://www.clever.cloud/developers/doc/deploy/storage/cellar/index.html.md)**, object storage compatible with Amazon S3: the default choice for uploads, from any runtime
- **[FS Bucket](https://www.clever.cloud/developers/doc/deploy/storage/fs-bucket/index.html.md)**, a network folder mounted with `CC_FS_BUCKET`: for software that needs a file system. Not available with Docker, and not for SQLite or a cache

With Cellar, the AWS SDKs need three settings:

```js
import { S3Client } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  endpoint: `https://${process.env.CELLAR_ADDON_HOST}`,
  region: "us-east-1",
  credentials: {
    accessKeyId: process.env.CELLAR_ADDON_KEY_ID,
    secretAccessKey: process.env.CELLAR_ADDON_KEY_SECRET,
  },
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
});
```

- Without the two checksum options, uploads can fail with `MissingContentLength` or a `400` error. The other SDKs have the same options, except Ruby, which doesn't need them
- `us-east-1` is only a required value: the files stay in the region of the add-on
- A new add-on has no bucket. Bucket names are unique in a region, shared with all customers: let the user choose one
- For uploads from a browser, use presigned URLs, and a CORS configuration on the bucket. Setting one replaces the existing one: read it first

## Health check

A deployment succeeds when `/` answers with a status from `200` to `499`, so an application without its database can pass. To check more, add a route that tests what the application can't work without, and set it in [`CC_HEALTH_CHECK_PATH`](https://www.clever.cloud/developers/doc/manage/healthcheck/index.html.md). This route must answer with a `2xx` status: no redirect, no authentication. If it fails, the old instances keep the traffic.

## Docker

With the [Docker runtime](https://www.clever.cloud/developers/doc/deploy/applications/docker/index.html.md), each instance runs **one container**, built from the `Dockerfile` at the root of the project. Docker Compose, `cron.json`, `CC_WORKER_COMMAND`, FS Buckets, and hooks don't work, except `CC_RUN_SUCCEEDED_HOOK`. Request Flow runs its middleware on the instance, in front of the container, which keeps its port.

- **Port**: listen on `0.0.0.0:8080`. `PORT` is `8080` in the container, even with `ENV PORT` in the `Dockerfile`. For another port, set it in `CC_DOCKER_EXPOSED_HTTP_PORT`, and set `PORT` to the same value if the application reads it
- **Migrations, workers, and schedules**: start them from the image, in its entrypoint or with a process manager, or in a separate application
- **Build variables**: environment variables only reach the build if the stage that uses them declares them, such as `ARG VITE_API_URL`
- **Build secrets**: an `ARG` stays in the history of the image. Mount the variable as a secret instead:

```dockerfile
# syntax=docker/dockerfile:1
FROM node:26-alpine
WORKDIR /app
COPY package*.json .npmrc ./
RUN --mount=type=secret,id=NPM_TOKEN,env=NPM_TOKEN npm ci
```

The `.npmrc` file holds `//registry.npmjs.org/:_authToken=${NPM_TOKEN}`, not the token.

Prefer the runtime of the language when there is one: Clever Cloud then maintains the system, and all the features above are available.
