---
title: How the Clever Cloud API will evolve
date: 2026-12-18
description: New Clever Cloud API routes are versionless, existing /v2 and /v4 routes stay served, and a dated header and lifecycle headers handle breaking changes and deprecations
tags:
  - api
  - versioning
authors:
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

[Axo](https://www.clever.cloud/blog/company/2026/12/04/whats-new-on-clever-cloud-2026/), the rewrite of Clever Cloud in Rust, prepares the ground for the new APIs we'll deploy throughout the coming year. These new APIs will follow new rules for routes. They're designed to let the API evolve without breaking the scripts and integrations you already built on it.

## Versionless routes

The `/v2` and `/v4` prefixes mostly tell when a family of routes was designed, rather than which version of a contract it follows. New resources on `api.clever-cloud.com` take no version prefix, such as `/tenants/{id}/…` for an organisation or your personal space.

Existing `/v2` and `/v4` routes keep their paths and stay served: **you have nothing to migrate**. A new operation on an existing `/v2` or `/v4` resource keeps its prefix, so one resource never mixes two path styles.

## Stable routes, with a lifecycle

New routes will enter the public OpenAPI specification once their contract is settled, and from then on they'll be stable. They'll evolve through additions, such as new fields, optional parameters, or enum values, so your clients must tolerate the ones they don't know.

A rare breaking change on an existing route goes through the `Clever-API-Version` header, which carries a date such as `2026-12-18`. The route then answers the behavior current on that date, or the latest one without the header.

Older behaviors of a route announce their deprecation in the headers of its responses. For example, a request that keeps the behavior of `2026-12-18` on a route changed on February 1, 2027, would get these headers:

```http
HTTP/1.1 200 OK
Clever-API-Version: 2026-12-18
Deprecation: @1801440000
Sunset: Sat, 01 Jan 2028 00:00:00 GMT
Link: <https://www.clever.cloud/developers/changelog/…>; rel="deprecation"
```

`Deprecation` gives the date of the deprecation as a Unix timestamp, `Sunset` the date this behavior stops being served, and `Link` the migration guide. Log these headers in your clients, or alert on them, to know which calls to update before the removal date.

A `/v4` route that gets a versionless equivalent will be deprecated, but still served: it sends no `Sunset` until a removal date is decided.

- [Browse the API reference](/api/swagger/)
- [Learn more about API versioning](/api/#versioning-and-lifecycle)
- [Read what's new on Clever Cloud in 2026](https://www.clever.cloud/blog/company/2026/12/04/whats-new-on-clever-cloud-2026/)
