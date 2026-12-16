---
title: "Images update: Request Flow for Docker, GraalVM CE 25, FrankenPHP security fixes, Chromium 159, Clever Tools 5.7"
description: Request Flow middleware for Docker applications, GraalVM CE 25 for Java, the FrankenPHP 1.14.1 security release, Chromium 159, Clever Tools 5.7, Erlang 29.2, Clang 23, and stricter values for CC_NODE_BUILD_TOOL
date: 2026-12-16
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
  - Anubis 1.29.0
  - Apache 2.4.72
  - Chromium 159.0.8154.58
  - Clever Tools 5.7.0
  - curl 8.24.0
  - ExifTool 13.68
  - GraphicsMagick 1.3.50
  - Mise 2026.12.8
  - NGINX 1.30.9
  - OpenVPN 2.7.10
  - Poppler 26.12.0
  - Redis 8.12.2
  - ripgrep 16.0.0
  - SQLite 3.55.0
  - Tailscale 1.106.5
  - tmux 3.8a
  - Zellij 0.46.1
- **.NET:**
  - Update to 8.0.134
  - Update to 9.0.124
  - Update to 10.0.116
- **Docker:**
  - Update to 29.10.2
- **Erlang/Elixir:**
  - Erlang 27.3.4.21
  - Erlang 28.5.0.10
  - Erlang 29.2
  - rebar3 3.28.1
- **FrankenPHP:**
  - FrankenPHP 1.14.1 (PHP 8.6.0, Caddy 2.11.9)
- **Go:**
  - Update to 1.27.5
- **Java:**
  - GraalVM CE 25.6.5.1 (Java 25.0.5.1)
  - Gradle 8.14.9 and 9.9.4
- **Node.js & Bun:**
  - Update to 26.15.0 (npm 11.21.3)
  - Corepack 0.37.0
  - nvm 0.42.0
- **PHP:**
  - Composer 2.11.4
  - gRPC extension 1.86.0
  - MailParse extension 3.2.2
- **Python:**
  - Update to 3.14.11
  - Update to 3.15.3
  - pip 26.3.1
  - uv 0.13.14
- **Rust:**
  - Update to 1.100.1

## Request Flow for Docker applications

[Request Flow](/doc/manage/request-flow/) now runs its middleware in front of Docker applications, as with other runtimes. It includes Varnish, Redirection.io, OAuth2 Proxy, the Otoroshi challenge, a custom proxy, and the `block` mode. Enable them as usual, with `CC_REQUEST_FLOW` or a `clevercloud/varnish.vcl` file, for instance.

Your container keeps listening on its HTTP port, `8080` or the one set in `CC_DOCKER_EXPOSED_HTTP_PORT`: Clever Cloud maps port `9000` of the instance to it, behind the middleware. The container then no longer shares the network of the instance, so its other ports are unreachable, even from a Network Group.

Automatic detection also applies to Docker applications: a `clevercloud/varnish.vcl` file, `CC_REDIRECTIONIO_PROJECT_KEY`, or `OTOROSHI_CHALLENGE_SECRET` enables its middleware at the next deployment. If your container already runs such a service, set `CC_REQUEST_FLOW` to `disable`.

- [Learn more about Docker on Clever Cloud](/doc/deploy/applications/docker/#ports-mapping-and-network-groups)
- [Learn more about Request Flow on Clever Cloud](/doc/manage/request-flow/)

## GraalVM CE 25

Java applications can now run on [GraalVM Community Edition](https://www.graalvm.org) for Java 25, with its 25.6.5.1 release. It includes the `native-image` tool, to compile your application ahead of time. To use it, set `CC_JAVA_VERSION` to `graalvm-ce-25`, then redeploy:

```bash
clever env set CC_JAVA_VERSION graalvm-ce-25
```

`CC_JAVA_VERSION=graalvm-ce` still selects GraalVM CE for Java 17.

- [Learn more about Java on Clever Cloud](/doc/deploy/applications/java/#java-version)

## FrankenPHP 1.14.1 security release

FrankenPHP 1.14.1, used with `CC_PHP_VERSION=8.6`, fixes [three vulnerabilities](https://github.com/php/frankenphp/releases/tag/v1.14.1), two of them high severity. None affects the default configuration. Each one needs the just-in-time compiler of OPcache, a `root` built from request values, or a worker `match` rule. Its Mercure 1.1.7 hub fixes 13 others.

The FrankenPHP project doesn't publish these fixes for FrankenPHP 1.13.6, used with PHP 8.5. If your application enables one of these settings, or the Mercure hub with `--mercure` or the `mercure` directive, set `CC_PHP_VERSION` to `8.6`. FrankenPHP 1.14 includes the same extensions, except `protobuf`.

- [Learn more about FrankenPHP on Clever Cloud](/doc/deploy/applications/frankenphp/)
- [Read the FrankenPHP 1.14.1 release notes](https://github.com/php/frankenphp/releases/tag/v1.14.1)

## Stricter CC_NODE_BUILD_TOOL values

In Node.js applications, `CC_NODE_BUILD_TOOL` now accepts only its documented values, case ignored: `bun`, `custom`, `npm`, `npm-ci`, `npm-install`, `pnpm`, `yarn`, `yarn2`, and `yarn-berry`. With another value, the deployment fails with an error that lists them, instead of installing the dependencies with npm. Fix this variable, or remove it to let Clever Cloud detect the package manager from your lock file.

- [Learn more about package managers on Clever Cloud](/doc/deploy/applications/nodejs/#package-managers)

## Security updates

Several packages of this release fix vulnerabilities:

- Anubis 1.29.0 updates `golang.org/x/net` to fix [two HTML parsing vulnerabilities](https://github.com/TecharoHQ/anubis/releases/tag/v1.29.0)
- Apache 2.4.72 fixes [14 vulnerabilities](https://httpd.apache.org/security/vulnerabilities_24.html), one of them critical in `mod_http2` with client host name lookups
- cabextract 1.12 fixes [four vulnerabilities](https://www.cabextract.org.uk/#vulns), such as an out-of-bounds write with LZX data
- Chromium 159 includes [273](https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-desktop_01009249016.html) security fixes, and the [229](https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-desktop.html) of Chromium 158.0.8127.107, 27 of them critical
- Composer 2.11.4 fixes a [high severity code execution flaw](https://github.com/composer/composer/security/advisories/GHSA-9hpw-685q-356f) in projects you don't trust, even with `--no-plugins` and `--no-scripts`
- CUPS 2.4.21 fixes [22 low and medium severity vulnerabilities](https://github.com/OpenPrinting/cups/blob/v2.4.21/CHANGES.md), most of them in the scheduler
- curl 8.24.0 fixes [19 vulnerabilities](https://curl.se/docs/vuln-8.23.0.html), five of them of medium severity and the others low
- D-Bus 1.16.6 fixes an [authorization bypass](https://gitlab.freedesktop.org/dbus/dbus/-/blob/dbus-1.16.6/NEWS) with forged replies on the system bus, and a related denial of service
- Docker 29.10.2 of the Docker image includes BuildKit 0.35.2, which fixes [nine vulnerabilities](https://github.com/moby/moby/releases/tag/docker-v29.10.2), such as build cache poisoning
- Erlang 27.3.4.21, 28.5.0.10, and 29.2 fix [eight vulnerabilities](https://github.com/erlang/otp/security/advisories), such as a critical flaw in certificate name constraints
- ExifTool 13.68 is a [security update](https://exiftool.org/history.html)
- FrankenPHP 1.14.1 fixes [three vulnerabilities](https://github.com/php/frankenphp/releases/tag/v1.14.1), two of them high, and 13 others in its Mercure hub
- Ghostscript 10.08.1 is a [security maintenance release](https://ghostscript.readthedocs.io/en/gs10.08.1/News.html), which fixes several potential security issues
- gifsicle 1.100 fixes a [high severity out-of-bounds write](https://github.com/kohler/gifsicle/security/advisories/GHSA-vcmx-h3xw-8gch) with crafted GIF images
- glibc 2.44 includes a fix for an [out-of-bounds read](https://www.cve.org/CVERecord?id=CVE-2026-121757) in the UHC/CP949 character set conversion
- Go 1.27.5 fixes [six vulnerabilities](https://go.dev/doc/devel/release#go1.27.5) in the `encoding/json`, `mime/multipart`, and `net/http` packages
- Gradle 8.14.9 and 9.9.4 fix a [critical code injection](https://github.com/gradle/gradle/security/advisories/GHSA-586q-8676-p43g) through the plugin accessors of the Kotlin DSL
- GraphicsMagick 1.3.50 includes [security fixes](https://graphicsmagick.sourceforge.io/NEWS.html), such as an MVG injection through SVG files
- gRPC library 1.86.1 fixes two medium severity flaws, in [RBAC header matching](https://github.com/grpc/grpc/security/advisories/GHSA-35hf-jj6v-x87p) and [xDS certificate name matching](https://github.com/grpc/grpc/security/advisories/GHSA-789x-2j29-32jg)
- GStreamer 1.28.10 fixes [12 vulnerabilities](https://gstreamer.freedesktop.org/security/), such as a use-after-free in the MPEG-TS parser
- ImageMagick 7.1.2.38 fixes [22 vulnerabilities](https://github.com/ImageMagick/ImageMagick/security/advisories) in its last two releases, six of them high severity
- libffi 3.8.3 fixes [77 low and medium severity vulnerabilities](https://github.com/libffi/libffi/releases/tag/v3.8.3), most of them on other architectures than x86-64
- lxml 6.2.1 includes fixes for [three memory safety flaws](https://github.com/lxml/lxml/security/advisories), two of them high, such as a double free in `iterparse()`
- lxml-html-clean 0.4.7 fixes [three vulnerabilities](https://github.com/fedora-python/lxml_html_clean/security/advisories), such as a high severity ReDoS and two XSS bypasses
- Mercurial 7.2.6 is a [critical security release](https://mercurial-scm.org/relnotes/7.2), which fixes code execution with crafted repositories
- .NET SDK 8.0.134 and 9.0.124 fix the vulnerabilities of November 2026, and 10.0.116 those of [November and December](https://github.com/dotnet/core/blob/main/release-notes/10.0/10.0.16/10.0.16.md)
- NGINX 1.30.9 fixes [six vulnerabilities](https://nginx.org/en/security_advisories.html), such as a use-after-free when NGINX discards a request body
- nvm 0.42.0 fixes [ten vulnerabilities](https://github.com/nvm-sh/nvm/security/advisories), three of them high, such as a checksum bypass during installs
- OpenSSL 3.5.10 fixes [13 low severity vulnerabilities](https://openssl-library.org/news/vulnerabilities/), several of them in QUIC
- OpenVPN 2.7.10 fixes [three vulnerabilities](https://github.com/OpenVPN/openvpn/releases/tag/v2.7.10), such as a crash with malformed UDP packets
- PAM 1.7.4 fixes [two vulnerabilities](https://github.com/linux-pam/linux-pam/releases/tag/v1.7.4), such as configuration files looked up from the current directory
- Python 3.14.11 and 3.15.3 fix [several vulnerabilities](https://docs.python.org/release/3.14.11/whatsnew/changelog.html), such as in `http.cookiejar` and `imaplib`
- Redis 8.12.2 fixes [four vulnerabilities](https://github.com/redis/redis/releases/tag/8.12.2), such as a Sentinel configuration injection
- rsyslog 8.2612.1 fixes [18 vulnerabilities](https://github.com/rsyslog/rsyslog/blob/v8.2612.1/ChangeLog), four of them high, such as an SQL injection in `omclickhouse`
- runc 1.6.0 of the Docker image fixes a [medium severity flaw](https://github.com/opencontainers/runc/releases/tag/v1.6.0), with a crafted `/etc/passwd` file
- shadow 4.20.5 fixes a [vulnerability](https://github.com/shadow-maint/shadow/releases/tag/4.20.5) in the parsing of the `--prefix` and `--root` options
- soupsieve 4.1.4 fixes [16 vulnerabilities](https://github.com/facelessuser/soupsieve/security/advisories), four of them high, mostly denials of service
- Tesseract 5.5.5 fixes [nine vulnerabilities](https://github.com/tesseract-ocr/tesseract/security/advisories), six of them high, such as heap overflows with crafted images
- Unbound 1.26.3 fixes [11 vulnerabilities](https://github.com/NLnetLabs/unbound/releases/tag/release-1.26.3), such as possible code execution through DNS-over-QUIC
- virtualenv 21.16.0 fixes [26 vulnerabilities](https://github.com/pypa/virtualenv/security/advisories), and its filelock, platformdirs, and python-discovery dependencies 60 others
- xz 5.8.5 fixes [three vulnerabilities](https://github.com/tukaani-project/xz/releases/tag/v5.8.5), which could corrupt data in its encoders and x86 filter

## Other changes

- OpenSSL 3.6 reached its end of life: our images now include OpenSSL 3.5.10, of the long-term support 3.5 branch
- Instances now join your Tailscale network whatever the name of your application, adapted to the [naming rules of Tailscale](/doc/manage/tailscale/#name-of-the-instances)
- Clang and LLVM 23 are now the default versions, and GCC 16 is available as `gcc-16` and `g++-16`, next to GCC 15, the default one

## Linux Kernel

Kernel is [now updated independently](/changelog/2026/05-12-linux-kernel-7.0.6). Current version is 7.3.9.
