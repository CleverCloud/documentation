---
title: DocumentDB is available on PostgreSQL add-ons
description: Store JSON documents in a dedicated PostgreSQL 17 or 18 add-on with DocumentDB 1.2, compatible with a large part of the MongoDB API, its drivers, and its tools
date: 2026-12-15
tags:
  - addons
  - postgresql
authors:
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

[DocumentDB](https://documentdb.io/) 1.2 is available on Clever Cloud as an option of dedicated PostgreSQL 17 and 18 add-ons. This open-source project, governed by the Linux Foundation, brings a new managed document database to Clever Cloud, built on PostgreSQL.

Its gateway reports version 7.0 of the MongoDB API, and supports a large part of it. Your applications store and query JSON documents with MongoDB drivers and tools, such as `mongosh`. They get aggregation pipelines, transactions, and text, geographic, and vector search indexes. Your documents get the backups and monitoring of the add-on, and stay readable in SQL.

DocumentDB complements our [MongoDB add-on](/doc/deploy/databases/mongodb/), which keeps serving applications that need MongoDB 4.0 itself. The option only applies when you create an add-on, and the Console doesn't offer it. Create a DocumentDB add-on with Clever Tools:

```bash
clever addon create postgresql-addon my-documents --plan xxs_sml --addon-version 18 --option documentdb=true
```

Its gateway only accepts TLS connections: the documentation explains how to connect to it from `mongosh` and your applications.

- [DocumentDB documentation](https://documentdb.io/docs)
- [Learn more about DocumentDB on Clever Cloud](/doc/deploy/databases/documentdb/)
