---
title: Keycloak 26.8.3 is available (security update)
description: Keycloak 26.8.3 closes thirty-seven vulnerabilities, including account takeovers and privilege escalations, enforces the SAML OneTimeUse condition, and reduces the database load of session expiration
date: 2026-12-16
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

[Keycloak 26.8.3](https://github.com/keycloak/keycloak/releases/tag/26.8.3) is available on Clever Cloud. It's a security release that closes thirty-seven vulnerabilities, twenty-three of them in Keycloak itself. Several allow an account takeover or a privilege escalation. Update your Keycloak add-ons to this version as soon as possible.

## Security fixes

Seven of these vulnerabilities affect authentication. A flaw in WebAuthn passwordless login allowed an account takeover without any action from the victim. A post-broker login flag not bound to its user allowed another. Others bypassed an essential `acr` requirement, the one-time password (OTP) enrollment, or the profile verification and terms and conditions required actions. One counter-based OTP code could serve concurrent logins, and password reset emails sent to a Unicode email domain could reach another domain: [CVE-2026-114461](https://nvd.nist.gov/vuln/detail/CVE-2026-114461), [CVE-2026-127227](https://nvd.nist.gov/vuln/detail/CVE-2026-127227), [CVE-2026-97176](https://nvd.nist.gov/vuln/detail/CVE-2026-97176), [CVE-2026-114438](https://nvd.nist.gov/vuln/detail/CVE-2026-114438), [CVE-2026-118959](https://nvd.nist.gov/vuln/detail/CVE-2026-118959), [CVE-2026-118030](https://nvd.nist.gov/vuln/detail/CVE-2026-118030), and [CVE-2026-133227](https://nvd.nist.gov/vuln/detail/CVE-2026-133227).

Six others affect OpenID Connect flows and token exchange. Public clients could obtain user access tokens through Client-Initiated Backchannel Authentication (CIBA), and the JWT Authorization Grant bypassed identity provider login restrictions. The legacy token exchange could bypass a link-only identity provider, and a forged authorization code could detach another client's session. Pushed authorization requests (PAR) could still be reused despite the fix of 26.8.1, or exhaust memory without authentication: [CVE-2026-109082](https://nvd.nist.gov/vuln/detail/CVE-2026-109082), [CVE-2026-117627](https://nvd.nist.gov/vuln/detail/CVE-2026-117627), [CVE-2026-133222](https://nvd.nist.gov/vuln/detail/CVE-2026-133222), [CVE-2026-119605](https://nvd.nist.gov/vuln/detail/CVE-2026-119605), [CVE-2026-117859](https://nvd.nist.gov/vuln/detail/CVE-2026-117859), and [CVE-2026-112206](https://nvd.nist.gov/vuln/detail/CVE-2026-112206).

Five others expose secrets or weaken client registration. The User Session Note mapper exposed upstream access tokens, and the `view-clients` role or a vault reference revealed secrets. Client registration accepted revoked tokens, and let `manage-clients` disable fine-grained admin permissions: [CVE-2026-105302](https://nvd.nist.gov/vuln/detail/CVE-2026-105302), [CVE-2026-107604](https://nvd.nist.gov/vuln/detail/CVE-2026-107604), [CVE-2026-117688](https://nvd.nist.gov/vuln/detail/CVE-2026-117688), [CVE-2026-133434](https://nvd.nist.gov/vuln/detail/CVE-2026-133434), and [CVE-2026-135100](https://nvd.nist.gov/vuln/detail/CVE-2026-135100).

The release also fixes privilege escalations and authorization bypasses. A delegated administrator could become a realm administrator by moving a group, and the `impersonation` role could impersonate administrators of other realms. The System for Cross-domain Identity Management (SCIM) API listed the personal data of all users without per-user permission, and User-Managed Access (UMA) registration bypassed authorization: [CVE-2026-116468](https://nvd.nist.gov/vuln/detail/CVE-2026-116468), [CVE-2026-133431](https://nvd.nist.gov/vuln/detail/CVE-2026-133431), [CVE-2026-116470](https://nvd.nist.gov/vuln/detail/CVE-2026-116470), and [CVE-2026-118947](https://nvd.nist.gov/vuln/detail/CVE-2026-118947).

Brokered logins reject replayed Security Assertion Markup Language (SAML) assertions with a `OneTimeUse` condition ([CVE-2026-18967](https://nvd.nist.gov/vuln/detail/CVE-2026-18967)). The release also updates the MariaDB and PostgreSQL drivers, ASM, Jackson Databind, and Vert.x Web Client: [CVE-2026-119210](https://nvd.nist.gov/vuln/detail/CVE-2026-119210), [CVE-2026-119276](https://nvd.nist.gov/vuln/detail/CVE-2026-119276), [CVE-2026-119277](https://nvd.nist.gov/vuln/detail/CVE-2026-119277), [CVE-2026-119280](https://nvd.nist.gov/vuln/detail/CVE-2026-119280), [CVE-2026-119281](https://nvd.nist.gov/vuln/detail/CVE-2026-119281), [CVE-2026-107314](https://nvd.nist.gov/vuln/detail/CVE-2026-107314), [CVE-2026-107315](https://nvd.nist.gov/vuln/detail/CVE-2026-107315), [CVE-2026-110257](https://nvd.nist.gov/vuln/detail/CVE-2026-110257), [CVE-2026-110258](https://nvd.nist.gov/vuln/detail/CVE-2026-110258), [CVE-2026-110260](https://nvd.nist.gov/vuln/detail/CVE-2026-110260), [CVE-2026-110261](https://nvd.nist.gov/vuln/detail/CVE-2026-110261), [CVE-2026-110263](https://nvd.nist.gov/vuln/detail/CVE-2026-110263), [CVE-2026-110879](https://nvd.nist.gov/vuln/detail/CVE-2026-110879), and [CVE-2026-118489](https://nvd.nist.gov/vuln/detail/CVE-2026-118489).

## Behavior changes and bug fixes

Some of these fixes change behaviors your integrations may rely on. CIBA now requires client authentication, so public clients can no longer use it. User Session Note mappers no longer copy identity provider tokens into claims: call the broker token endpoint instead. A client holding such a mapper, or another mapper that is no longer valid, can't be updated until you fix or remove it.

A SAML identity provider now rejects an assertion with a `OneTimeUse` condition presented twice. It also rejects one older than its new **OneTimeUse maximum age** setting, 1 hour by default. SCIM listings only return the users and groups the caller can view. OpenID Connect discovery no longer advertises the PAR endpoint when the `par` feature is disabled.

Changing the default and optional client scopes of a realm now requires `manage-realm` instead of `manage-clients`, and `view-clients` no longer gives access to the private keys of clients. Add the Redirect URL of your organisations to the valid redirect URIs of the `account` client, or invited users land on the account console instead of your application.

With **Allow UTF-8** enabled, emails with non-ASCII addresses or display names fail to send if the SMTP server doesn't advertise `SMTPUTF8`. When it's disabled, Keycloak rejects email addresses with non-ASCII domain names. Review the [migration guide](https://www.keycloak.org/docs/latest/upgrading/#migration-changes) before you update.

Among the bug fixes, the session expiration task no longer multiplies database queries for each realm. Introduced in 26.8.0, this regression loaded databases hosting many realms. Argon2 passwords are no longer re-hashed at every login when the password policy of the realm sets hash iterations. **Trust Email** now applies to emails with uppercase letters when the first broker login shows the profile review.

## How to update

Update through the add-on's dashboard in the [Clever Cloud Console](https://console.clever-cloud.com). You can also set the `CC_KEYCLOAK_VERSION` environment variable of the underlying Java application to `26.8.3` and rebuild it, or use [Clever Tools](/doc/tools/cli/operators/):

```bash
clever features enable operators

clever keycloak version check yourKeycloakNameOrId --format json
clever keycloak version update yourKeycloakNameOrId --target 26.8.3
```

- [Learn more about Keycloak on Clever Cloud](/doc/deploy/services/keycloak)
- [Read the Keycloak 26.8.3 release notes](https://www.keycloak.org/2026/12/keycloak-2683-released)
