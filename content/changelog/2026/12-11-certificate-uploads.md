---
title: Uploaded TLS certificates require a domain on Clever Cloud
description: An uploaded TLS certificate must now name a domain added to an application, and uploads have limits per certificate and per organisation
date: 2026-12-11
tags:
  - domain
  - security
authors:
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

The [upload form](https://api.clever-cloud.com/v2/certificates/new) for TLS certificates now checks the names of each certificate. It stores a certificate only if at least one of them is a domain added to an application, or a subdomain of one. Add your domain to an application first, then upload its certificate. For a wildcard certificate such as `*.example.com`, add `example.com` or `*.example.com`. A name under a domain Clever Cloud provides, such as `cleverapps.io`, never meets this requirement.

Uploads also have limits: 100 names per certificate, and domains that belong to at most 4 organisations. Each organisation can serve 1,000 uploaded certificates, each counting once under its common name. Once you reach this quota, you can still renew a certificate, and the certificates Clever Cloud generates for your domains with Let's Encrypt don't count. The certificates you already uploaded keep working, and count in this quota. A refused upload tells which rule applies.

- Learn more about [uploading your own certificates](/doc/security/ssl/#uploading-my-own-certificates)
