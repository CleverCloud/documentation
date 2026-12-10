---
type: docs
linkTitle: Materia TS
title: Materia TS
description: Deploy Materia Time Series store distributed across 3 datacenters, storage-based, resilient and compatible with Warp 10 ecosystem
keywords:
- materia ts
- time series
- warp 10
- serverless database
- distributed storage
- high availability
aliases:
- /doc/addons/materia-ts
- /doc/databases/materia-ts
---

Materia is a new serverless databases offering by Clever Cloud. A whole range of services meeting the needs expressed by our customers in recent years, with an open and resilient approach. It includes deployment across multiple availability zones, compatibility with existing protocols, clients, and pay-as-you-go billing. It's built on the [FoundationDB](https://www.foundationdb.org/) open source transactional engine. A distributed and robust solution, notably thanks to its high simulation capacity.

Materia TS is the time series database of this family, designed for simplicity. You have no instance size to choose and no storage capacity to manage: an endpoint, a read token, and a write token are all you need. Once the servers reply, your data is durable: it's synchronously replicated over 3 data centers in Paris.

You don't have to configure leaders, followers: high availability is included, by design.

> [!NOTE] Materia TS is in private access
> Ask for activation to your sales representative or [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice)

{{% include "shared/warp10-concepts" %}}

## Create a Materia TS add‑on

To create a Materia TS add-on, use the [Console](https://console.clever-cloud.com) or the following command in Clever Tools:

```bash
clever addon create ts myTS --org myCompany
```

The add-on is immediately created, with a read token and a write token. Link it to an application to inject its [environment variables](#environment-variables).

### Quotas

Each add-on has two quotas. Set them at creation with the `--option` flag of Clever Tools, or later with its [`ts` commands](/doc/cli-reference/#ts):

| Option            | Description                                               | Minimum | Maximum    | Default |
| ----------------- | --------------------------------------------------------- | ------- | ---------- | ------- |
| `maxActiveSeries` | Distinct series written to in a calendar month (UTC)      | 100     | 1,000,000  | 10,000  |
| `maxPointsPerDay` | Data points written per day, enforced as a sustained rate | 1       | 50,000,000 | 86,400  |

```bash
clever addon create ts myTS --org myCompany --option maxActiveSeries=50000,maxPointsPerDay=172800
```

To show the quotas, how much of them the add-on uses, and change them later, enable the experimental `ts` feature of Clever Tools:

```bash
clever features enable ts
clever ts quota myTS
clever ts quota set myTS --max-active-series 50000 --max-points-per-day 172800
```

The count of active series restarts on the first day of each month and is an estimate. Once it reaches `maxActiveSeries`, Materia TS refuses writes to new series, and the series already written to during the month keep accepting points.

Each ingestion node enforces `maxPointsPerDay` as a rate of this value divided by 86,400 points per second. Writes above this rate are slowed, then refused with an HTTP `429 Too Many Requests` status. It isn't a daily budget: you can't save points up and send them in a burst.

## Environment variables

A linked application receives the address of the add-on and its two tokens:

| Name                             | Description                             |
| -------------------------------- | --------------------------------------- |
| `TS_HOST`                        | Host of the Warp 10 endpoints           |
| `TS_URL`                         | URL of the Warp 10 endpoints            |
| `TS_READ_TOKEN`                  | Token to read the series of the add-on  |
| `TS_READ_TOKEN_CREATION_DATE`    | Creation date of the read token         |
| `TS_READ_TOKEN_EXPIRATION_DATE`  | Expiration date of the read token       |
| `TS_READ_TOKEN_REVOCATION_ID`    | Revocation ID of the read token         |
| `TS_WRITE_TOKEN`                 | Token to write the series of the add-on |
| `TS_WRITE_TOKEN_CREATION_DATE`   | Creation date of the write token        |
| `TS_WRITE_TOKEN_EXPIRATION_DATE` | Expiration date of the write token      |
| `TS_WRITE_TOKEN_REVOCATION_ID`   | Revocation ID of the write token        |

The two tokens expire 30 days after their creation, at the dates their `_EXPIRATION_DATE` variables give. One day before by default, Clever Cloud creates a new pair, updates the variables of the add-on, and redeploys its linked applications. The previous tokens stay valid until they expire, so an application keeps writing and reading while it redeploys.

### Renewal period

The renewal period sets how long before their expiration Clever Cloud renews the two tokens. It's an ISO 8601 duration, such as `P1D`, `PT36H`, or `P7D`, from 24 hours to 15 days, half the lifetime of the tokens. Set it at creation with `--option tokenRenewalPeriod=P2D`. To show it and change it later, use the `ts` commands of Clever Tools:

```bash
clever ts tokens renewal myTS
clever ts tokens renewal set myTS P2D
```

> [!NOTE] Read the tokens from the environment
> Don't copy a token into your code or configuration: it stops working when it expires. Read `TS_READ_TOKEN` and `TS_WRITE_TOKEN` from the environment, as each redeployment updates them.

## Using your Materia TS add-on

Materia TS uses the Warp 10 time series engine and its WarpScript query language. It provides PromQL and a Prometheus ingestion gateway in addition to the Warp 10 endpoints.

| Endpoint                                                                               | Description                                     |
| -------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `https://materiats.eu-fr-1.services.clever-cloud.com/api/v0/update`                    | Warp 10 compatible ingestion                    |
| `https://materiats.eu-fr-1.services.clever-cloud.com/api/v0/exec`                      | WarpScript query language                       |
| `https://catalyst-materiats.eu-fr-1.services.clever-cloud.com/prometheus/remote_write` | Prometheus ingestion gateway, with remote write |
| `https://prometheus-materiats.eu-fr-1.services.clever-cloud.com/prometheus`            | PromQL, as a Prometheus API base URL            |

For the WarpScript functions, such as `FETCH`, see the [Warp 10 reference](https://www.warp10.io/doc/reference).

The ingestion endpoint expects the write token in the `X-Warp10-Token` HTTP header. A WarpScript passes the read token to the functions that read, such as `FETCH`. Prometheus-related endpoints expect a token as the password of HTTP basic authentication, with any username: the write token to send samples, the read token to query.

For example, write a point to a `temperature` series, then read its last hour. Materia TS adds a `.app` label holding the ID of the add-on:

```bash
curl -H "X-Warp10-Token: $TS_WRITE_TOKEN" \
  --data-binary "// temperature{room=kitchen} 21.5" \
  https://materiats.eu-fr-1.services.clever-cloud.com/api/v0/update

curl --data-binary "[ '$TS_READ_TOKEN' 'temperature' { 'room' 'kitchen' } NOW 1 h ] FETCH" \
  https://materiats.eu-fr-1.services.clever-cloud.com/api/v0/exec
```

{{% include "shared/warp10-time" %}}

### Query with PromQL

The PromQL endpoint serves the query API of Prometheus under its `/prometheus` base URL, with the read token. Query it with `curl`, or set this base URL and the read token as the password of a Prometheus data source in Grafana:

```bash
curl -u ":$TS_READ_TOKEN" --data-urlencode "query=sum(up)" \
  https://prometheus-materiats.eu-fr-1.services.clever-cloud.com/prometheus/api/v1/query
```

### Send metrics with Telegraf

[Telegraf](https://docs.influxdata.com/telegraf/) writes to Materia TS with its Warp 10 output plugin, which posts to the ingestion endpoint. Telegraf replaces `${TS_WRITE_TOKEN}` with the value of this environment variable when it reads its configuration:

```toml
[[outputs.warp10]]
  prefix = "telegraf."
  warp_url = "https://materiats.eu-fr-1.services.clever-cloud.com"
  token = "${TS_WRITE_TOKEN}"
```

The plugin names each series after the prefix, the measurement, and the field, such as `telegraf.cpu.usage_idle`, and turns the tags of the metric into labels. Each field is a data point, which counts against `maxPointsPerDay`.

### Send metrics with Prometheus

Prometheus sends its samples to the ingestion gateway with [remote write](https://prometheus.io/docs/prometheus/latest/configuration/configuration/#remote_write), the write token as the password of HTTP basic authentication. It doesn't read environment variables in its configuration: as the user running Prometheus, write the token to a file only this user can read:

```bash
(umask 077 && printf '%s' "$TS_WRITE_TOKEN" > /etc/prometheus/ts-write-token)
```

Then reference this file in the configuration of Prometheus:

```yaml
remote_write:
  - url: https://catalyst-materiats.eu-fr-1.services.clever-cloud.com/prometheus/remote_write
    basic_auth:
      password_file: /etc/prometheus/ts-write-token
```

This file holds a copy of the token: at each renewal, write it again with the new value of `TS_WRITE_TOKEN` before the previous token expires.

The gateway refuses the samples above the rate of `maxPointsPerDay` with a `429` status, and Prometheus drops them by default. Set `maxPointsPerDay` to at least the number of samples Prometheus scrapes per second, multiplied by 86,400.

## Technical constraints

Each WarpScript execution runs within the following limits. Materia TS tokens carry no capability to raise them: a call to `LIMIT`, `MAXOPS`, or another function that sets a limit fails with a `missing capability` error.

| Limit          | Description                                              | Value      |
| -------------- | -------------------------------------------------------- | ---------- |
| `LIMIT`        | Maximum number of data points a script execution fetches | 10,000,000 |
| `MAXBUCKETS`   | Maximum number of buckets a call to `BUCKETIZE` creates  | 1,000,000  |
| `MAXDEPTH`     | Maximum depth (number of levels) of the execution stack  | 5,000      |
| `MAXGEOCELLS`  | Maximum number of cells of a `GEOSHAPE`                  | 10,000     |
| `MAXGTS`       | Maximum number of GTS a script fetches                   | 1,000,000  |
| `MAXLOOP`      | Maximum number of milliseconds a loop runs               | 5,000      |
| `MAXOPS`       | Maximum number of operations of a script execution       | 5,000,000  |
| `MAXPIXELS`    | Maximum size (in pixels) of an image `PGraphics` creates | 1,000,000  |
| `MAXRECURSION` | Maximum nesting depth of macro calls                     | 16         |
| `MAXSYMBOLS`   | Maximum number of symbols a script defines at once       | 64         |
