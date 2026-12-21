---
title: Keycloak 26.8.4 is available (security update)
description: Keycloak 26.8.4 closes eighteen vulnerabilities in authentication, User-Managed Access, redirects, and the Admin API, and enforces the authentication level of policy-selected flows for single sign-on
date: 2026-12-21
tags:
  - addons
  - keycloak
authors:
  - name: Sébastien Allemand
    link: https://github.com/allemas
    image: https://github.com/allemas.png?size=40
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

[Keycloak 26.8.4](https://github.com/keycloak/keycloak/releases/tag/26.8.4) is available on Clever Cloud. It's a security release that closes eighteen vulnerabilities, fifteen of them in Keycloak itself. Update your Keycloak add-ons to this version as soon as possible.

## Security fixes

Six of these vulnerabilities affect authentication and required actions. Client-level mandatory Proof Key for Code Exchange (PKCE) wasn't applied on the login actions entry point, and a POST request to the consent endpoint bypassed pending required actions. Consent could still issue tokens after the user was disabled. The credential reset endpoint didn't apply the minimum `acr`, and a policy-selected one-time password (OTP) flow accepted a single sign-on established with a password only. A client policy flow replacement could also inherit an earlier level of assurance: [CVE-2026-125652](https://nvd.nist.gov/vuln/detail/CVE-2026-125652), [CVE-2026-133221](https://nvd.nist.gov/vuln/detail/CVE-2026-133221), [CVE-2026-133220](https://nvd.nist.gov/vuln/detail/CVE-2026-133220), [CVE-2026-133228](https://nvd.nist.gov/vuln/detail/CVE-2026-133228), [CVE-2026-135768](https://nvd.nist.gov/vuln/detail/CVE-2026-135768), and [CVE-2026-148842](https://nvd.nist.gov/vuln/detail/CVE-2026-148842).

Four others affect User-Managed Access (UMA). ID tokens issued before a revocation, or carrying the claims of a disabled user, could mint requesting party tokens (RPTs), and UMA issued RPTs for disabled resource server clients. URI suffix matching also allowed an authorization bypass: [CVE-2026-133224](https://nvd.nist.gov/vuln/detail/CVE-2026-133224), [CVE-2026-144906](https://nvd.nist.gov/vuln/detail/CVE-2026-144906), [CVE-2026-133225](https://nvd.nist.gov/vuln/detail/CVE-2026-133225), and [CVE-2026-133537](https://nvd.nist.gov/vuln/detail/CVE-2026-133537).

The release also fixes redirect and information disclosure issues. The redirect URI domain allowlist could be bypassed, and post-logout redirect URIs allowed an open redirect. The client update endpoint of the Admin API v2 revealed whether a client ID exists, the users count endpoint ignored per-user view permissions, and the parameterized scope user property mapper skipped the user access check: [CVE-2026-118425](https://nvd.nist.gov/vuln/detail/CVE-2026-118425), [CVE-2026-133536](https://nvd.nist.gov/vuln/detail/CVE-2026-133536), [CVE-2026-136703](https://nvd.nist.gov/vuln/detail/CVE-2026-136703), [CVE-2026-143801](https://nvd.nist.gov/vuln/detail/CVE-2026-143801), and [CVE-2026-137602](https://nvd.nist.gov/vuln/detail/CVE-2026-137602).

The release also updates Undertow: [CVE-2026-28367](https://nvd.nist.gov/vuln/detail/CVE-2026-28367), [CVE-2026-28368](https://nvd.nist.gov/vuln/detail/CVE-2026-28368), and [CVE-2026-28369](https://nvd.nist.gov/vuln/detail/CVE-2026-28369).

## Behavior changes and bug fixes

Some of these fixes change behaviors your integrations may rely on. The **Allow IPv4 loopback address** and **Allow IPv6 loopback address** options of the Secure Redirect URIs Enforcer now only apply to literal IP addresses. Hostnames, including `localhost`, follow the usual scheme and permitted domain rules. Keycloak also checks the effective redirect URI during authorization, so it can reject callbacks registered earlier and show an error page. Use literal loopback addresses where appropriate.

With client policies using the `auth-flow-enforcer` executor, existing single sign-on sessions must now meet the configured authentication level, even when the client doesn't request an `acr`. Users may have to authenticate again.

Per-client delegated administrators can manage client scopes again. With fine-grained admin permissions, the per-client manage permission now allows assigning any existing client scope of the realm, without the global `manage-clients` role. Grant it only to administrators you trust with these scopes, their protocol mappers, and their role scope mappings.

A System for Cross-domain Identity Management (SCIM) PATCH request removing a list of members or groups now removes them. Keycloak previously returned `200 OK` without any change. Microsoft Entra ID uses this form: review the membership of the groups it provisions, as the update doesn't remove the members Entra already considers removed. Keycloak also no longer enables the Hibernate second-level cache, which only matters for custom extensions relying on it. Review the [migration guide](https://www.keycloak.org/docs/latest/upgrading/#migration-changes) before you update.

Among the bug fixes, required actions no longer fail with an "already authenticated as different user" error, a regression introduced in 26.8.2. Keycloak no longer overloads the CPU after a clock rollback.

## How to update

Update through the add-on's dashboard in the [Clever Cloud Console](https://console.clever-cloud.com). You can also set the `CC_KEYCLOAK_VERSION` environment variable of the underlying Java application to `26.8.4` and rebuild it, or use [Clever Tools](/doc/tools/cli/operators/):

```bash
clever features enable operators

clever keycloak version check yourKeycloakNameOrId --format json
clever keycloak version update yourKeycloakNameOrId --target 26.8.4
```

- [Learn more about Keycloak on Clever Cloud](/doc/deploy/services/keycloak)
- [Read the Keycloak 26.8.4 release notes](https://www.keycloak.org/2026/12/keycloak-2684-released)
