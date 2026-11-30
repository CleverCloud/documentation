---
type: docs
weight: 1
linkTitle: Secrets management
title: Secrets management with KV v2
description: Store, version, recover and destroy application secrets in Secret & Keys (KMS) with the Vault-compatible KV v2 engine
keywords:
- kms
- secrets management
- kv v2
- vault kv
- secret versioning
- compare-and-set
---

Secrets management answers a simple question: where do your applications read the credentials they need? Database passwords, third-party API tokens, signing certificates or webhook secrets don't belong in your code, your repositories or your CI logs. Secret & Keys (KMS) stores them in a versioned key-value engine compatible with Vault KV v2, mounted at `secret/`.

Unlike [key management](/doc/security/kms/keys/), this engine returns the value you stored: your application needs the actual password to open its database connection. Each secret is a JSON object stored under a path, such as `app/db`, and every write creates a new numbered version. You keep the full history, recover a previous value or destroy it for good.

## Write and read a secret

The write body wraps your fields in a `data` object. A read without a version returns the newest version ever written:

```bash
# Write a secret
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -X POST "$VAULT_ADDR/v1/secret/data/app/db" \
  -d '{"data":{"user":"app","password":"alpha"}}'

# Read the latest version
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/secret/data/app/db"

# Read a specific version
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/secret/data/app/db?version=1"
```

The response keeps the Vault envelope, with your fields under `data.data` and the version information under `data.metadata`:

```json
{
  "data": {
    "data": { "user": "app", "password": "alpha" },
    "metadata": { "version": 1, "created_time": "2026-10-28T09:14:02Z", "destroyed": false, "deletion_time": "" }
  },
  "lease_duration": 0,
  "renewable": false
}
```

The same operations work with the Vault CLI, once `VAULT_ADDR` and `VAULT_TOKEN` point to your add-on:

```bash
vault kv put -mount=secret app/db user=app password="$(openssl rand -base64 32)"
vault kv get -mount=secret app/db
vault kv get -mount=secret -version=1 app/db
vault kv get -mount=secret -field=password app/db
```

## Avoid concurrent overwrites

When several processes may update the same secret, pass the version you last read in `options.cas`. The service refuses the write if the current version differs, so a concurrent rotation is never silently overwritten:

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -X POST "$VAULT_ADDR/v1/secret/data/app/db" \
  -d '{"data":{"user":"app","password":"bravo"},"options":{"cas":1}}'
```

This write only succeeds if the current version is `1`. With the Vault CLI, use `vault kv put -mount=secret -cas=1 app/db user=app password=bravo`.

## List, delete, recover and destroy

The engine separates reversible operations from permanent ones. A soft delete hides a version and keeps it recoverable. A destroy erases the payload and can't be reversed.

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

> [!IMPORTANT] Deleting doesn't fall back to the previous version
> After writing versions 1, 2 and 3 then deleting, a plain read answers `404` instead of serving version 2. If deleting a compromised credential revealed the one it replaced, you would serve the credential you just rotated away. To get a value back, undelete its version, or read an old version explicitly and write it forward as a new one.

## Manage secrets with Clever Tools

Clever Tools includes `clever kms` commands for everyday operations on your secrets, without installing a Vault client:

```bash
# List your secrets
clever kms

# Create a secret
clever kms put smtp-password "$(openssl rand -base64 24)"

# Update a secret, which creates a new version
clever kms patch smtp-password "$(openssl rand -base64 24)"

# Destroy a secret
clever kms destroy smtp-password
```

Use the Vault CLI or the API for versions, compare-and-set and soft deletes.

## Current limitations

Per-secret settings such as `max_versions`, `cas_required`, `delete_version_after` and `custom_metadata` aren't stored. A write that carries `custom_metadata` is accepted and the field is dropped, while writing these settings to the metadata route answers `400` with the parameter name. The engine doesn't support `PATCH` nor the `subkeys` route: read the secret, update the fields and write a new version instead. The `created_by` fields reflect the calling token, not the original writer.

The engine is always mounted at `secret/`. You can't create another KV mount or move this one, so tools configured for a custom mount path must target `secret/`.
