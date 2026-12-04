---
type: docs
weight: 4
linkTitle: Reference
title: Secret & Keys (KMS) reference
description: Check Secret & Keys (KMS) tokens, understand their rights, handle API errors and review the differences with HashiCorp Vault
keywords:
- kms
- vault compatibility
- token rights
- error codes
- lookup-self
- seal
---

This page gathers the details you need once your application works with [Secret & Keys (KMS)](/doc/security/kms/): how to inspect a token, what each grant allows, how to react to each error, and where the API differs from HashiCorp Vault.

## Check your token

The `lookup-self` route needs no right and tells you exactly what the token can do. Call it first when a request is refused, and once in your CI pipeline so a misconfigured token fails loudly:

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/auth/token/lookup-self" | jq .data
```

The `policies` array of a `tenant` token lists about thirty rights. The output below is truncated:

```json
{
  "accessor": "75a4232f3ab36575a7f22ff047fd569b…",
  "policies": [
    "kv.read_latest", "kv.write", "kv.list", "transit.create_key", "transit.encrypt", "transit.decrypt",
    "…",
    "sys.seal_status", "sys.list_mounts", "sys.read_mount", "auth.token_lookup_self"
  ],
  "ttl": 0,
  "expire_time": null,
  "renewable": false,
  "clever_kms": {
    "org_id": "orga_1a2b3c4d",
    "addon_id": "kms_5e6f7a8b",
    "lifetime_managed_here": false
  }
}
```

Read these fields first:

- `accessor` is a non-secret handle. Quote it in a support request instead of the token.
- `clever_kms.addon_id` is the real ID of the add-on this token addresses, which starts with `kms_`. Check it first when calls succeed but the data isn't where you expect: an old token keeps talking to the old add-on.
- `clever_kms.org_id` is the owner of the add-on: an organisation ID, or a `user_` ID for an add-on in a personal space.
- `policies` lists the operations this token may call, named by right. A call missing from this list answers `403`. The four `sys.*` and `auth.*` entries are present on every token.
- `ttl` and `expire_time` are always `0` and `null`. The service enforces any expiry built into the token but can't read the date out of it, so it doesn't report one.

A token that only lists the four baseline entries authenticates, then gets refused everywhere. If you see this, send the output to [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice).

## Token rights

Authorization lives inside the token. Each operation maps to a named right, about thirty in total, and the service checks the token for it on every call. Tokens come with one of two grants:

- `tenant`: every data-plane operation on your add-on, meaning every operation on secrets and keys. It covers all of KV v2 (read, write, list, history, delete, undelete, destroy) and all of Transit (create, rotate, encrypt, decrypt, sign, verify, HMAC, data keys, random bytes, delete and trim keys). Applications receive this token as `VAULT_TOKEN`.
- `admin`: everything in `tenant`, plus sealing and unsealing your own tenant through `sys/seal` and `sys/unseal`. You receive it as `VAULT_ADMIN_TOKEN`. Keep it for operator tooling and emergency procedures.

Sealing applies to your tenant only, not to the whole service. A sealed tenant answers `503` on every route until an `admin` token unseals it.

> [!WARNING] Treat the tenant token as a master credential
> A workload holding a `tenant` token can also create, rotate and delete keys, and enumerate every secret name. Keep it in your application environment, never in code or logs.

### Token renewal

Don't schedule token renewal. Every response carries `lease_duration: 0`, and that value is correct: nothing is leased, and the API exposes no `renew-self` route. If you reuse Vault client code that renews a lease at 80% of its duration, remove that logic and treat a `403` as the signal to read the token again from your environment.

## Handle errors

Branch on the status code, never on the message text. The service never answers `401`: every token problem is a `403`, as with Vault.

- `400`: the request is malformed, or names a Vault parameter the service doesn't implement, and the message names it. Fix the request. Parameters set to their Vault default value are always accepted.
- `403`: the token is invalid or revoked, or it's valid but lacks the right. Both cases are deliberately indistinguishable. Read the token again once, and if it's refused too, check `lookup-self`.
- `403` with `not provisioned`: the token is valid, but the add-on it names has never been provisioned on this deployment. Compare `clever_kms.addon_id` with the ID of the add-on you meant.
- `404`: authorization succeeded, but nothing exists at that path, or the version is deleted or destroyed. Don't re-authenticate: a client that refreshes its token on `404` loops forever.
- `503`: the tenant is sealed, or the service is unavailable. Retry with backoff, a new token doesn't help.

To tell the two `403` cases apart, call `lookup-self`. If it answers `200` while your real call answers `403`, the token is valid and the right is missing. If it answers `403` too, the token itself is invalid:

```bash
curl -sS -o /dev/null -w '%{http_code}\n' -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/auth/token/lookup-self"
```

A retry policy that terminates refreshes the token once on `403` and stops there. A fresh token carries the same rights as the old one, so retrying a `403` twice only retries a permissions problem:

```python
import hvac.exceptions

def call(fn):
    try:
        return fn(client_with(token()))
    except hvac.exceptions.Forbidden:
        # 403: refresh once, then give up
        return fn(client_with(token(force_refresh=True)))
    except hvac.exceptions.InvalidPath:
        # 404: authorized but nothing there, never re-authenticate
        raise
    except hvac.exceptions.VaultDown:
        # 503: back off and retry, a new token won't help
        raise
```

For an unauthenticated liveness probe, use `GET /version`: `/v1/sys/health` and `/v1/sys/seal-status` require a token.

## Differences with HashiCorp Vault

Most of the API surface a client touches behaves like HashiCorp Vault 2.0.3. The differences below are the ones that can reach your code, by area.

### Authentication and tokens

There is no `auth/*/login` route, no renewal, no revocation and no token creation: set the token directly. `lookup-self` works. The service has no policy store, so `sys/policies` and `sys/capabilities-self` answer `404`, and the `policies` array of `lookup-self` lists operations, not policy names.

### Mounts and tenancy

The mounts are fixed: `secret/`, `transit/` and `sys/`. You can't create, move or tune mounts, so a tool configured for a KV engine at another path must target `secret/`. The token chooses the add-on, not the URL, and the `X-Vault-Namespace` header is ignored.

### Secrets (KV v2)

Per-secret settings such as `max_versions`, `cas_required` and `delete_version_after` aren't stored: writing them to the metadata route answers `400` with the parameter name. `custom_metadata` is ignored in a `data` write body, as in Vault, but stored when you write it to the metadata route. The `subkeys` route isn't available. The `created_by` fields reflect the calling token, not the original writer.

### Keys (Transit)

Derived keys (`context`), convergent encryption, `associated_data`, key export, import and backup aren't available: these parameters answer `400` instead of being silently ignored. RSA keys sign but don't encrypt. ML-KEM and hybrid keys are an extension that Vault can't read.

### Operations

`/v1/sys/health` and `/v1/sys/seal-status` require a token, and `GET /version` serves as an unauthenticated probe. `sys/seal` and `sys/unseal` act on your tenant, not on the whole service. Metrics aren't exposed under `sys/metrics`.
