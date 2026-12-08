---
type: docs
weight: 4
linkTitle: Reference
title: Secret & Keys (KMS) reference
description: Check and restrict Secret & Keys (KMS) tokens, understand their rights, handle API errors, and review the differences with HashiCorp Vault
keywords:
- kms
- vault compatibility
- token rights
- biscuit
- attenuation
- error codes
- lookup-self
- seal
---

Once your application works with [Secret & Keys (KMS)](/doc/security/kms/), this page helps you inspect a token and understand what each grant allows. It also explains how to handle each error, and where the API differs from HashiCorp Vault.

> [!NOTE] Secret & Keys (KMS) is in private access
> [Secret & Keys (KMS)](/doc/security/kms/) explains how to get access to it.

## Check your token

The tokens of the add-on carry the right to call the `lookup-self` route, which tells you what the token can do. Call it first when the service refuses a request, and once in your CI pipeline so a misconfigured token fails early:

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/auth/token/lookup-self" | jq .data
```

The `policies` array of a `tenant` token lists about thirty rights, abridged below:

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

These fields help you diagnose a problem:

| Field                 | Meaning                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------ |
| `accessor`            | A non-secret handle: quote it in a support request instead of the token                                |
| `clever_kms.addon_id` | The real ID of the add-on this token addresses, which starts with `kms_`                               |
| `clever_kms.org_id`   | The owner of the add-on: an organisation ID, or a `user_` ID for an add-on in a personal space         |
| `policies`            | The operations this token may call, named by right: a call missing from this list answers `403`        |
| `ttl`, `expire_time`  | Always `0` and `null`: the service enforces any expiry built into the token, but can't report its date |

Check `clever_kms.addon_id` first when calls succeed but the data isn't where you expect: an old token keeps talking to the old add-on.

The tokens of the add-on list the four `sys.*` and `auth.*` entries. A token that lists only these four authenticates, then the service refuses all its calls: send the output to [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice).

## Token rights

Authorization lives inside the token. Each operation maps to a named right, about thirty in total, and the service checks the token for it on every call. Tokens come with one of two grants:

| Grant    | Variable            | Allows                                                                               |
| -------- | ------------------- | ------------------------------------------------------------------------------------ |
| `tenant` | `VAULT_TOKEN`       | Every operation on the secrets and keys of your add-on, which your applications need |
| `admin`  | `VAULT_ADMIN_TOKEN` | Everything in `tenant`, plus `sys/seal` and `sys/unseal`                             |

The `tenant` grant covers all of KV v2: read, write, list, history, delete, undelete, and destroy. On Transit, it lets you create, rotate, delete, and trim keys. It also lets you encrypt, decrypt, sign, verify, compute hash-based message authentication codes (HMAC), and generate data keys or random bytes. Keep the `admin` token for operator tooling and emergency procedures.

A sealed tenant answers `503` on every route until an `admin` token unseals it.

> [!NOTE] Treat the tenant token as a master credential
> A workload holding a `tenant` token can also create, rotate, and delete keys, and read every secret of the add-on. Keep it out of your code and logs, and give each application its own [credential](/doc/security/kms/#manage-credentials), [restricted](#restrict-a-token) to what it needs.

### Token renewal

Don't schedule token renewal. Every response carries `lease_duration: 0`, and that value is correct: the service leases nothing, and the API exposes no `renew-self` route. If you reuse Vault client code that renews a lease at 80% of its duration, remove that logic. A `403` doesn't mean the token expired: diagnose it with `lookup-self`.

## Restrict a token

Add-on tokens are [Eclipse Biscuit](https://doc.biscuitsec.org/) tokens. Anyone who holds one can attenuate it: add a block of checks that restricts what the new token allows, without contacting Clever Cloud. The holder of the new token can't remove these checks. Give each application a token limited to the operations it needs, rather than the `tenant` token.

### Inspect the token

Install [biscuit-cli](https://github.com/biscuit-auth/biscuit-cli), save the token in a file, then inspect it:

```bash
printf '%s' "$VAULT_TOKEN" > kms.biscuit
biscuit inspect kms.biscuit
```

Delete this file once you've attenuated the token: it holds the `tenant` token of the add-on.

The authority block names the owner of the add-on, the add-on, and the grant:

```text
Authority block:
== Datalog v3.0 ==
product("clever-kms");
tenant("orga_1a2b3c4d");
resource("kms_5e6f7a8b");
right("tenant");
```

### Limit operations

The service gives each check the right that the request needs, as `operation($op)`. A token that only reads the latest version of each secret:

```bash
biscuit attenuate kms.biscuit \
  --block 'check if operation($op), ["kv.read_latest", "auth.token_lookup_self"].contains($op)' \
  > reader.biscuit
```

Give the content of the new file to the application as its `VAULT_TOKEN`. This token reads `secret/data/app/db`, but a write, a read of an older version, or an encryption answers `403`. Keep `auth.token_lookup_self` in each list: without it, `lookup-self` answers `403` too, and you can no longer [check the token](#check-your-token). Its `policies` then list only the rights that remain.

The rights of the `tenant` grant, by area:

| Area             | Rights                                                                                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Secrets, read    | `kv.list`, `kv.read_latest`, `kv.read_version`, `kv.read_version_history`                                                                                  |
| Secrets, write   | `kv.delete_latest`, `kv.delete_metadata`, `kv.delete_versions`, `kv.destroy_versions`, `kv.undelete`, `kv.write`, `kv.write_metadata`                      |
| Keys, use        | `transit.decrypt`, `transit.encrypt`, `transit.generate_data_key`, `transit.hmac`, `transit.random`, `transit.rewrap`, `transit.sign`, `transit.verify`    |
| Keys, management | `transit.create_key`, `transit.delete_key`, `transit.list_keys`, `transit.read_key`, `transit.rotate_key`, `transit.trim_key`, `transit.update_key_config` |
| Service          | `auth.token_lookup_self`, `sys.list_mounts`, `sys.read_mount`, `sys.seal_status`                                                                           |

Checks restrict operations, not paths: a token that reads secrets reads all the secrets of its add-on. To separate the secrets of different applications, give each one its own add-on.

### Limit in time

A restricted token stays valid as long as its source token. Add `--add-ttl` with a duration or a date to make it expire, here after 30 days:

```bash
biscuit attenuate kms.biscuit --add-ttl 30d \
  --block 'check if operation($op), ["transit.encrypt", "transit.decrypt", "auth.token_lookup_self"].contains($op)' \
  > crypto.biscuit
```

Once it expires, the token answers `403` on every route, `lookup-self` included.

## Handle errors

Branch on the status code, never on the message text. The service never answers `401`: every token problem is a `403`, as with Vault.

| Code                         | Meaning                                                                        | What to do                                                        |
| ---------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------- |
| `400`                        | A malformed request, or a Vault parameter the service doesn't implement        | Fix the parameter the message names                               |
| `403`                        | An invalid or revoked token, or a valid token that lacks the right             | Check `lookup-self`, and don't retry                              |
| `403` with `not provisioned` | A valid token, but the service never provisioned the add-on it names           | Compare `clever_kms.addon_id` with the ID of the add-on you meant |
| `404`                        | Authorization succeeded, but the path or version doesn't exist, or got deleted | Don't re-authenticate: a client that does loops forever           |
| `503`                        | A sealed tenant, or an unavailable service                                     | Retry with backoff: a new token doesn't help                      |

The two causes of a plain `403` look the same on purpose. To tell them apart, call `lookup-self`. If it answers `200` while your real call answers `403`, the token is valid and the right is missing. If it answers `403` too, the token itself is invalid:

```bash
curl -sS -o /dev/null -w '%{http_code}\n' -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/auth/token/lookup-self"
```

Retry only `503`, with backoff. A `403` or a `404` gets the same answer on every attempt with the same token, so report it instead:

```python
import os
import time

import hvac
import hvac.exceptions

client = hvac.Client(url=os.environ["VAULT_ADDR"], token=os.environ["VAULT_TOKEN"])

def call(fn, attempts=5):
    for attempt in range(attempts):
        try:
            return fn()
        except hvac.exceptions.Forbidden:
            # 403: retrying never helps, tell an invalid token from a missing right
            try:
                client.auth.token.lookup_self()
            except hvac.exceptions.Forbidden:
                raise RuntimeError("the token is invalid or revoked") from None
            raise RuntimeError("the token lacks the right for this call") from None
        except hvac.exceptions.InvalidPath:
            # 404: authorized, but nothing there: never re-authenticate
            return None
        except hvac.exceptions.VaultDown:
            # 503: sealed tenant or unavailable service: back off and retry
            time.sleep(2 ** attempt)
    raise RuntimeError("the KMS stayed unavailable")

secret = call(lambda: client.secrets.kv.v2.read_secret_version(path="app/db", mount_point="secret", raise_on_deleted_version=True))
```

## Differences with HashiCorp Vault

Most of the API a client touches behaves like HashiCorp Vault 2.0.3. Below, by area, are the differences that can reach your code.

### Authentication and tokens

The API has no `auth/*/login` route, and no route to renew, revoke, or create tokens: set the token directly. Create credentials in the [Console](/doc/security/kms/#manage-credentials). The service has no policy store: `sys/policies` and `sys/capabilities-self` answer `404`, and the `policies` of `lookup-self` list operations.

### Mounts and tenancy

Engines use fixed mounts: `secret/`, `transit/`, and `sys/`. You can't create, move, or tune mounts, so a tool configured for a KV engine at another path must target `secret/`. The token chooses the add-on, not the URL, and the service ignores the `X-Vault-Namespace` header.

### Secrets (KV v2)

Per-secret settings such as `max_versions`, `cas_required`, and `delete_version_after` aren't stored: writing them to the metadata route answers `400`, whatever their value. The service ignores `custom_metadata` in a `data` write body, as Vault does, but stores it from the metadata route. The `subkeys` and `config` routes aren't available. The `created_by` fields reflect the calling token, not the original writer.

### Keys (Transit)

Creating a key needs a JSON body, even `{}`: `vault write -f transit/keys/<name>` answers `400`. Derived keys (`derived` and `context`), convergent encryption, `associated_data`, and exportable keys aren't available: these parameters answer `400` instead of being silently ignored, unless you set them to their Vault default, such as `false`. Key export, backup, and import aren't available either, nor scheduled rotation with `auto_rotate_period`, nor the `hash` route. RSA keys sign but don't encrypt, even though the key read reports `supports_encryption: true`. [Post-quantum keys](/doc/security/kms/keys/#post-quantum-keys) are an extension that Vault can't read.

### Operations

`/v1/sys/health` answers `403`, even with a token, and `/v1/sys/seal-status` requires one: use `GET /version`, which needs no token, as a liveness probe. `/version` and `vault status` report the version of the service, not a Vault version. `sys/seal` and `sys/unseal` act on your tenant, not on the whole service. Metrics aren't exposed under `sys/metrics`.
