---
type: docs
linkTitle: Warp 10
title: Warp 10
description: Use Warp 10 Geo Time series database on Clever Cloud with presentations, concepts, and implementation examples
keywords:
  - GTS
  - warp 10
  - Quantum
  - visualization
  - time series
  - database
aliases:
- /doc/develop/observability/warp10
- /doc/administrate/metrics/warp10/
- /doc/metrics/warp10
---

{{% include "shared/warp10-concepts" %}}

## Endpoint

The Clever Cloud Warp 10 endpoint is:

```html
https://c2-warp10-clevercloud-customers.services.clever-cloud.com/api/v0
```

- Learn more about [endpoint gateway on warp10.io](https://www.warp10.io/content/03_Documentation/03_Interacting_with_Warp_10/01_Introduction)

You can find the endpoint and an available token under the `metric` tab of your application. You can query our Warp 10 platform with your own script. Here's an example with `curl`:

```bash
  curl -T <Path/to/a/warpscript_file> https://c2-warp10-clevercloud-customers.services.clever-cloud.com/api/v0/exec
```

## Token

Tokens are based on your application with the notion of producer and owner. Hence, only the data owner can see it.

You can find a 5 days available token in the `metric` tab of your application.

{{% include "shared/warp10-time" %}}

## Technical constraints

Each WarpScript execution runs within the following limits. Warp 10 raises a limit only for a token that carries the matching capability: otherwise, a call to `LIMIT`, `MAXOPS`, or another function that sets a limit fails with a `missing capability` error.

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

## Visualization and exploration

### Quantum

Quantum is a web tool used to run some WarpScript. You can access to it from your metrics interface.

It provides the path to the Clever Cloud Warp 10 gateway and let you explore your data.

## Classes Reference

In Warp 10, classes organize metrics from various sources, like applications or add-ons, into categories such as CPU usage or memory statistics. WarpScript selects the data to retrieve and analyze by these classes.

For a complete list of Telegraf classes and their descriptions, see [the classes list](/doc/observability/metrics/#classes).
