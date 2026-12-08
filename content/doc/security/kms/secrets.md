---
type: docs
linkTitle: Secrets management
title: Secrets management with KV v2
description: Store, version, recover, and destroy application secrets in Secret & Keys (KMS) with the Vault-compatible KV v2 engine
keywords:
- kms
- secrets management
- kv v2
- vault kv
- secret versioning
- compare-and-set
- credential rotation
---

Secrets management answers a simple question: where do your applications read the credentials they need? Database passwords, third-party API tokens, signing certificates, or webhook secrets don't belong in your code, your repositories, or your CI logs. Secret & Keys (KMS) stores them in a versioned key-value engine compatible with Vault [KV v2](/doc/security/kms/#key-concepts), mounted at `secret/`.

Unlike [key management](/doc/security/kms/keys/), this engine returns the value you stored: your application needs the actual password to open its database connection. Each secret is a JSON object stored under a path, such as `app/db`, and every write creates a new numbered version. You keep the full history, recover a previous value, or destroy it for good.

The examples read `VAULT_ADDR` and `VAULT_TOKEN` from your add-on, and send bodies with `Content-Type: application/json`.

> [!NOTE] Secret & Keys (KMS) is in private access
> [Secret & Keys (KMS)](/doc/security/kms/) explains how to get access to it.

## Write and read a secret

The write body wraps your fields in a `data` object. A read without a version returns the newest version ever written:

{{< tabs >}}

{{< tab name="curl" >}}

```bash
# Write a secret
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/secret/data/app/db" \
  -d '{"data":{"user":"app","password":"alpha"}}'

# Read the latest version
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/secret/data/app/db"

# Read a specific version
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/secret/data/app/db?version=1"
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
# Write a secret
vault kv put -mount=secret app/db user=app password=alpha

# Read the latest version
vault kv get -mount=secret app/db

# Read a specific version
vault kv get -mount=secret -version=1 app/db
```

{{< /tab >}}

{{< /tabs >}}

The response keeps the Vault envelope, abridged below, with your fields under `data.data` and the version information under `data.metadata`:

```json
{
  "data": {
    "data": { "password": "alpha", "user": "app" },
    "metadata": { "created_time": "2026-10-28T09:14:02Z", "custom_metadata": null, "deletion_time": "", "destroyed": false, "version": 1 }
  },
  "lease_duration": 0,
  "renewable": false
}
```

## Update some fields

To change some fields of a secret without rewriting the others, send a `PATCH` with the `Content-Type: application/merge-patch+json` header. The service merges the fields into the latest version and stores the result as a new version:

{{< tabs >}}

{{< tab name="curl" >}}

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/merge-patch+json" \
  -X PATCH "$VAULT_ADDR/v1/secret/data/app/db" \
  -d '{"data":{"password":"bravo"}}'
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
vault kv patch -mount=secret app/db password=bravo
```

{{< /tab >}}

{{< /tabs >}}

## Avoid concurrent overwrites

When several processes may update the same secret, pass the version you last read in `options.cas`. If the current version differs, the service refuses the write with `400` and `check-and-set parameter did not match the current version`, so a concurrent rotation is never silently overwritten. These writes only succeed if the current version is `2`:

{{< tabs >}}

{{< tab name="curl" >}}

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/secret/data/app/db" \
  -d '{"data":{"user":"app","password":"charlie"},"options":{"cas":2}}'
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
vault kv put -mount=secret -cas=2 app/db user=app password=charlie
```

{{< /tab >}}

{{< /tabs >}}

## Add custom metadata

Attach key-value metadata to a secret, such as its owner or the service that consumes it, through the metadata route. The service stores it for the secret as a whole, not per version, and returns it when you read the metadata. As in Vault, it ignores `custom_metadata` in a `data` write:

{{< tabs >}}

{{< tab name="curl" >}}

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/secret/metadata/app/db" \
  -d '{"custom_metadata":{"owner":"billing-team"}}'

curl -sS -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/secret/metadata/app/db" | jq .data.custom_metadata
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
vault kv metadata put -mount=secret -custom-metadata=owner=billing-team app/db
vault kv metadata get -mount=secret app/db
```

{{< /tab >}}

{{< /tabs >}}

## List, delete, recover, and destroy

The engine separates reversible operations from permanent ones. A soft delete hides a version you can recover, and a destroy erases it.

| Action               | Request                             | Effect                                                                                |
| -------------------- | ----------------------------------- | ------------------------------------------------------------------------------------- |
| List children        | `LIST /v1/secret/metadata/app`      | Immediate children only, folders end with `/`. Answers `404` when empty.              |
| Version history      | `GET /v1/secret/metadata/app/db`    | Every version with its state and timestamps, plus `current_version`.                  |
| Soft-delete latest   | `DELETE /v1/secret/data/app/db`     | Hides the latest version. Reversible.                                                 |
| Soft-delete versions | `POST /v1/secret/delete/app/db`     | Hides the versions in the body, for example `{"versions":[1,2]}`. Reversible.         |
| Undelete             | `POST /v1/secret/undelete/app/db`   | Restores the exact value of the versions in the body, for example `{"versions":[3]}`. |
| Destroy              | `POST /v1/secret/destroy/app/db`    | Erases the payload of the versions in the body permanently. Not reversible.           |
| Purge path           | `DELETE /v1/secret/metadata/app/db` | Removes every version and the path itself.                                            |

The Vault CLI exposes the same lifecycle:

```bash
vault kv list -mount=secret app
vault kv metadata get -mount=secret app/db
vault kv delete -mount=secret app/db
vault kv undelete -mount=secret -versions=2 app/db
vault kv destroy -mount=secret -versions=1 app/db
vault kv metadata delete -mount=secret app/db
```

> [!NOTE] Deleting doesn't fall back to the previous version
> After writing versions 1, 2, and 3, then deleting, a plain read answers `404` instead of serving version 2. If deleting a compromised credential revealed the one it replaced, you would serve the credential you rotated away. To get a value back, undelete its version, or read an old version explicitly and write it forward as a new one.

## Centralize application credentials

Your applications need passwords and tokens to reach their dependencies: a payment provider API key, an SMTP password, or the credentials of an external database. Store them once, under a path per application such as `billing/stripe`, instead of copying them into each application. Each application then needs only `VAULT_ADDR` and `VAULT_TOKEN`, and reads the rest at startup. A `tenant` token reads every secret of its add-on, so use one add-on per environment, or per group of applications that may share secrets. Give each application a [read-only token](/doc/security/kms/tokens/#restrict-a-token):

```python
import os
import hvac

client = hvac.Client(url=os.environ["VAULT_ADDR"], token=os.environ["VAULT_TOKEN"])
secret = client.secrets.kv.v2.read_secret_version(path="billing/stripe", mount_point="secret", raise_on_deleted_version=True)
stripe_api_key = secret["data"]["data"]["api_key"]
```

Every change creates a new version with a timestamp, so you know when a credential changed. Use [compare-and-set](#avoid-concurrent-overwrites) when an automated job rotates the value, so two jobs never overwrite each other.

## Rotate a compromised credential

When a credential leaks, write the new value as a new version, then soft-delete the compromised version. Reads serve the new version. If you delete it later, reads answer `404` instead of falling back to an older one, so a compromised credential never comes back by accident. Once you close the incident, destroy the compromised version to erase its value from the history.

## Limitations

The engine is always mounted at `secret/`, and some per-secret settings of Vault, such as `max_versions`, aren't stored. [Differences with HashiCorp Vault](/doc/security/kms/#secrets-kv-v2) lists these differences with HashiCorp Vault.
