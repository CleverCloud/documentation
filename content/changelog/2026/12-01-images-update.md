---
title: "Images update: Python 3.15, Redis 8.12, Hugo 0.168 minimum, CC_NODE_VERSION precedence"
description: Python 3.15 for Python applications, Redis 8.12, Hugo 0.168 as the minimum version, CC_NODE_VERSION before engines.node, a stricter CC_PHP_VERSION for FrankenPHP, and Zola detected from zola.toml only
date: 2026-12-01
tags:
  - images
  - update
authors:
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

We updated all our images. Deployment is in progress for all our users.

- **Common:**
  - Mise 2026.11.14
  - PDFio 1.6.7
  - Redis 8.12.0
- **Python:**
  - uv 0.13.10
  - Python 3.15 is now available
- **Static:**
  - Hugo 0.160 to 0.167 are no longer available

## Python 3.15

Python applications can now use [Python 3.15](https://docs.python.org/3.15/whatsnew/3.15.html), with its 3.15.2 release. It brings explicit lazy imports, UTF-8 as the default encoding, and a statistical sampling profiler, among other changes. To use it, set `CC_PYTHON_VERSION` to `3.15`, then redeploy:

```bash
clever env set CC_PYTHON_VERSION 3.15
```

Python 3.13 stays the default version, also used when you set `CC_PYTHON_VERSION` to `3`.

- [Learn more about Python on Clever Cloud](/doc/deploy/applications/python/#python-version)
- [Read the Python 3.15 release notes](https://docs.python.org/3.15/whatsnew/3.15.html)

## Hugo 0.168 minimum

Hugo 0.160 to 0.167 are no longer included in our images, [as announced](/changelog/2026/11-04-hugo-0.169-default/). Static applications can set `CC_HUGO_VERSION` to `0.168`, or to `0.169`, the default version. With an older version, the deployment of any application that sets this variable fails: update it or remove it, then redeploy.

To keep an older Hugo version while you migrate your website, remove `CC_HUGO_VERSION` and [declare this version in a `mise.toml` file](/changelog/2026/11-04-hugo-0.169-default/#stay-on-an-older-version-with-mise).

- [Learn more about Hugo on Clever Cloud](/doc/deploy/applications/static/#hugo)

## CC_NODE_VERSION takes precedence

In Node.js applications, `CC_NODE_VERSION` now takes precedence over the `engines.node` field of `package.json`, [as announced](/changelog/2026/11-04-node-version-precedence/). `engines.node` applies when this variable isn't set. Applications that set only one of them, or none, keep the same behavior.

- [Learn more about Node.js versions on Clever Cloud](/doc/deploy/applications/nodejs/#set-nodejs-version)

## FrankenPHP and CC_PHP_VERSION

FrankenPHP applications now accept only the PHP versions of a FrankenPHP release in our images, [as announced](/changelog/2026/11-26-images-update/#frankenphp-114). With another value of `CC_PHP_VERSION`, such as `8.4`, the deployment fails with an error that names this variable. Set it to `8`, `8.5`, or `8.6`, or remove it.

- [Learn more about FrankenPHP on Clever Cloud](/doc/deploy/applications/frankenphp/#frankenphp-version-and-tools)

## Zola detected from zola.toml only

The [auto-build](/doc/deploy/applications/static/#static-site-generators-ssg-auto-build) of Static applications now detects a Zola project from its `zola.toml` file only, [as announced](/changelog/2026/11-10-images-update/#zola-auto-build-with-zolatoml). A `config.toml` file no longer starts a Zola build: if your website relies on the auto-build, rename this file to `zola.toml`.

## Security updates

Several packages of this release fix vulnerabilities:

- glibc 2.44 includes fixes for three vulnerabilities in `glob` and character set conversions, such as [CVE-2026-121758](https://www.cve.org/CVERecord?id=CVE-2026-121758)
- PDFio 1.6.7 fixes an [out-of-bounds read](https://github.com/michaelrsweet/pdfio/security/advisories/GHSA-556p-f65h-4xv2) when it embeds crafted PNG images
- uv 0.13.10 rejects [ZIP archives](https://github.com/astral-sh/uv/security/advisories/GHSA-vjvj-3m3f-fgmm) that uv and pip would extract with different contents

## Linux Kernel

Kernel is [now updated independently](/changelog/2026/05-12-linux-kernel-7.0.6). Current version is 7.3.7.
