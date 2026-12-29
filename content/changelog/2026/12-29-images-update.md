---
title: "Images update: FrankenPHP, Chromium, PgBouncer, and Docker security fixes, Hugo 0.172, Rust 1.101, Bun 1.5"
description: FrankenPHP 1.14.3, Hugo 0.170 to 0.172, Rust 1.101, Bun 1.5, Clever Tools 5.8, and security fixes in Chromium, containerd, PgBouncer, runc, and Static Web Server
date: 2026-12-29
tags:
  - images
  - update
authors:
  - name: Maxime Sorin
    link: https://github.com/s0dyy
    image: https://github.com/s0dyy.png?size=40
excludeSearch: true
---

We updated all our images.

- **Common:**
  - Anubis 1.29.1
  - Chromium 159.0.8154.112
  - Clever Tools 5.8.0
  - ExifTool 13.71
  - Mise 2026.12.19
  - PgBouncer 1.26.2
  - Tailscale 1.106.7
- **Docker:**
  - containerd 2.4.4
  - runc 1.6.1
- **Erlang/Elixir:**
  - Erlang 28.5.0.11
  - Erlang 29.2.1
- **FrankenPHP:**
  - FrankenPHP 1.14.3 (PHP 8.6.1, Caddy 2.11.9)
- **Node.js & Bun:**
  - Bun 1.5.0
- **PHP:**
  - APCu extension 5.2.0
  - gRPC extension 1.86.1
  - MailParse extension 3.2.3
  - MongoDB extension 1.21.16 (PHP 8.3 and 8.4) and 2.1.16 (PHP 8.5)
- **Python:**
  - uv 0.14.0
- **Rust:**
  - Update to 1.101.0
- **Static:**
  - Static Web Server 2.44.4
  - Hugo 0.170.1, 0.171.2, and 0.172.0 are now available

## Security updates

Several packages of this release fix vulnerabilities:

- Chromium 159.0.8154.112 includes [16](https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-desktop_01147941507.html) security fixes, and the [236](https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-desktop_0515809033.html) of Chromium 159.0.8154.107, 23 of them critical
- containerd 2.4.4 of the Docker image fixes [three vulnerabilities](https://github.com/containerd/containerd/releases/tag/v2.4.4), such as a high severity one when it restores a checkpoint
- FrankenPHP 1.14.3 is a [security release](https://github.com/php/frankenphp/releases/tag/v1.14.3), and embeds PHP 8.6.1
- PgBouncer 1.26.2 fixes [ten vulnerabilities](https://github.com/pgbouncer/pgbouncer/releases/tag/pgbouncer_1_26_2), such as authentication bypasses
- runc 1.6.1 of the Docker image fixes a [high severity flaw](https://github.com/opencontainers/runc/releases/tag/v1.6.1) in the `tmpcopyup` mount option
- Static Web Server 2.44.4 fixes [five vulnerabilities](https://github.com/static-web-server/static-web-server/security/advisories), such as an open redirect

## Linux Kernel

Kernel is [now updated independently](/changelog/2026/05-12-linux-kernel-7.0.6). Current version is 7.3.11.
