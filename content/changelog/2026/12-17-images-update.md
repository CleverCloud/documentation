---
title: "Images update: Node.js, PHP, and FrankenPHP security releases"
description: Node.js 26.15.1, PHP 8.2.37, 8.3.38, 8.4.29, 8.5.14, and 8.6.1 security releases, their fixes applied to PHP 7.0 to 8.1, the FrankenPHP 1.14.2 security release, and security fixes in glibc, Kerberos, and urllib3
date: 2026-12-17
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
  - ExifTool 13.69
  - Mise 2026.12.9
  - Tailscale 1.106.6
- **FrankenPHP:**
  - FrankenPHP 1.14.2 (PHP 8.6.1, Caddy 2.11.9)
- **Node.js & Bun:**
  - Update to 26.15.1 (npm 11.21.3)
- **PHP:**
  - Security fixes for 7.0, 7.1, 7.2, 7.3, 7.4, 8.0, and 8.1
  - Update to 8.2.37
  - Update to 8.3.38
  - Update to 8.4.29
  - Update to 8.5.14
  - Update to 8.6.1

## Node.js 26.15.1 security release

Node.js 26.15.1 fixes a [critical vulnerability](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability) in `JSON.parse()` that affects all Node.js 26 releases up to 26.15.0. A malformed JSON document from a remote client can crash the process, and in some conditions run code on the server. Node.js 22 and 24 aren't affected.

Your application uses this version when it doesn't request another one, or when its request matches 26.15.1, such as `26` or `26.15`. If `CC_NODE_VERSION` or `engines.node` selects an earlier Node.js 26 release, such as `26.14` or `26.15.0`, change it, then redeploy:

```bash
clever env set CC_NODE_VERSION 26
```

- [Learn more about Node.js versions on Clever Cloud](/doc/deploy/applications/nodejs/#set-nodejs-version)
- [Read the Node.js security announcement](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability)

## PHP security releases

PHP 8.2.37, 8.3.38, 8.4.29, 8.5.14, and 8.6.1 fix [15 vulnerabilities](https://www.php.net/ChangeLog-8.php#8.5.14), five of them critical. One allows command injection through `escapeshellcmd()` or the fifth argument of `mail()` with a legacy multibyte locale, such as `zh_CN.gbk`. Another allows SQL injection on a MySQL connection with the `gb18030` charset.

Two other critical ones only affect PHP running as an Apache module (`mod_php`): PHP with Apache applications run PHP through PHP-FPM, and FrankenPHP embeds PHP. With PHP-FPM, a high severity flaw lets a remote client fill the disk with the temporary files of aborted requests.

PHP 7.0 to 8.1 reached [end of life](https://www.php.net/supported-versions.php), but we applied these fixes to our builds of these versions. Two of the 15 vulnerabilities don't affect PHP 7.0 to 7.4, and one doesn't affect PHP 8.0, as the code involved didn't exist yet in these versions. PHP 5.6 doesn't include these fixes.

These builds only include the fixes we apply, so PHP 8.1 and earlier can remain affected by other vulnerabilities. Migrate to a supported version such as PHP 8.4 or 8.5: PHP 8.2 reaches its end of life on December 31, 2026. To change the PHP version of your application, set `CC_PHP_VERSION`, then redeploy:

```bash
clever env set CC_PHP_VERSION 8.5
```

- [Learn more about PHP on Clever Cloud](/doc/deploy/applications/php/)
- [Read the PHP security releases announcement](https://www.php.net/archive/2026.php#2026-12-17-1)

## FrankenPHP 1.14.2 security release

FrankenPHP 1.14.2, used with `CC_PHP_VERSION=8.6`, fixes [13 vulnerabilities](https://github.com/php/frankenphp/releases/tag/v1.14.2) of FrankenPHP, and includes PHP 8.6.1. The high severity one lets PHP run scripts outside the document root, when a `root` directive uses request values. Three others concern worker mode, such as the `SID` constant, which kept the session ID of a previous request.

The default FrankenPHP 1.13.6, based on PHP 8.5, still includes PHP 8.5.13: the FrankenPHP project didn't publish a new release for it. It remains affected by these vulnerabilities of FrankenPHP and PHP, including the injections above and a hang specific to thread-safe builds.

To get the fixes of PHP and FrankenPHP, set `CC_PHP_VERSION` to `8.6`, which also moves your application to PHP 8.6. FrankenPHP 1.14 includes the same extensions, except `protobuf`. If you keep FrankenPHP 1.13.6, you do so at your own risk.

- [Learn more about FrankenPHP on Clever Cloud](/doc/deploy/applications/frankenphp/)
- [Read the FrankenPHP 1.14.2 release notes](https://github.com/php/frankenphp/releases/tag/v1.14.2)

## Other security updates

Several packages of this release fix vulnerabilities:

- glibc 2.44 includes fixes for three vulnerabilities, such as a [double free](https://www.cve.org/CVERecord?id=CVE-2026-145112) in its regular expression functions
- Kerberos 1.22.4 fixes [seven vulnerabilities](https://web.mit.edu/kerberos/krb5-1.22/README-1.22.4.txt), such as an impersonation by a rogue server of a connected realm
- urllib3 2.8.1 fixes [four vulnerabilities](https://github.com/urllib3/urllib3/releases/tag/2.8.1), three of them high, such as proxy headers disclosed through tunnels

## Linux Kernel

Kernel is [now updated independently](/changelog/2026/05-12-linux-kernel-7.0.6). Current version is 7.3.9.
