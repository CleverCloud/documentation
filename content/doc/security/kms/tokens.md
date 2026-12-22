---
type: docs
linkTitle: Tokens
title: Secrets & Keys (KMS) tokens
description: Check, restrict, and validate the tokens of Secrets & Keys (KMS), and understand the rights of each grant
keywords:
- kms
- token rights
- biscuit
- attenuation
- lookup-self
---

The tokens of Secrets & Keys (KMS) are [Eclipse Biscuit](https://doc.biscuitsec.org/) tokens: authorization lives inside the token. The add-on provides them as [credentials](/doc/security/kms/#manage-credentials). This page lists the rights of each grant, and shows how to check a token, restrict it, and validate it in your CI pipeline.

> [!NOTE] Secrets & Keys (KMS) is in private access
> [Secrets & Keys (KMS)](/doc/security/kms/) explains how to get access to it.

## Token rights

Each operation maps to a named right, which the service checks on every call. Tokens come with one of two grants, the sets of rights they carry:

| Grant    | Variable            | Allows                                                                               |
| -------- | ------------------- | ------------------------------------------------------------------------------------ |
| `tenant` | `VAULT_TOKEN`       | Every operation on the secrets and keys of your add-on, which your applications need |
| `admin`  | `VAULT_ADMIN_TOKEN` | Everything in `tenant`, plus `sys/seal` and `sys/unseal`                             |

The `tenant` grant covers all of KV v2: read, write, list, history, delete, undelete, and destroy. On Transit, it lets you create, rotate, delete, and trim keys. It also lets you encrypt, decrypt, sign, verify, compute hash-based message authentication codes (HMAC), and generate data keys or random bytes. Keep the `admin` token for operator tooling and emergency procedures.

The rights of the `tenant` grant, by area, about thirty in total:

| Area             | Rights                                                                                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Secrets, read    | `kv.list`, `kv.read_latest`, `kv.read_version`, `kv.read_version_history`                                                                                  |
| Secrets, write   | `kv.delete_latest`, `kv.delete_metadata`, `kv.delete_versions`, `kv.destroy_versions`, `kv.undelete`, `kv.write`, `kv.write_metadata`                      |
| Keys, use        | `transit.decrypt`, `transit.encrypt`, `transit.generate_data_key`, `transit.hmac`, `transit.random`, `transit.rewrap`, `transit.sign`, `transit.verify`    |
| Keys, management | `transit.create_key`, `transit.delete_key`, `transit.list_keys`, `transit.read_key`, `transit.rotate_key`, `transit.trim_key`, `transit.update_key_config` |
| Service          | `auth.token_lookup_self`, `sys.list_mounts`, `sys.read_mount`, `sys.seal_status`                                                                           |

> [!NOTE] Treat the tenant token as a master credential
> A workload holding a `tenant` token can also create, rotate, and delete keys, and read every secret of the add-on. Keep it out of your code and logs, and give each application its own [credential](/doc/security/kms/#manage-credentials), [restricted](#restrict-a-token) to what it needs.

## Token renewal

Don't schedule token renewal. Every response carries `lease_duration: 0`, and that value is correct: the service leases nothing, and the API exposes no `renew-self` route. If you reuse Vault client code that renews a lease at 80% of its duration, remove that logic. A `403` doesn't mean the token expired: diagnose it with `lookup-self`.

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

## Restrict a token

Anyone who holds a token can attenuate it: add a block of checks that restricts what the new token allows, without contacting Clever Cloud. The holder of the new token can't remove these checks. Give each application its own token, limited to the operations it needs.

### Inspect the token

Install [biscuit-cli](https://github.com/biscuit-auth/biscuit-cli), save the token in a file, then inspect it:

```bash
umask 077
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

Each check gets the [right](#token-rights) that the request needs, as `operation($op)`. A token that only reads the latest version of each secret:

```bash
biscuit attenuate kms.biscuit \
  --block 'check if operation($op), ["kv.read_latest", "auth.token_lookup_self"].contains($op)' \
  > reader.biscuit
```

Give the content of the new file to the application as its `VAULT_TOKEN`. This token reads `secret/data/app/db`, but a write, a read of an older version, or an encryption answers `403`. Keep `auth.token_lookup_self` in each list: without it, `lookup-self` answers `403` too, and you can no longer [check the token](#check-your-token). Its `policies` then list only the rights that remain.

Checks restrict operations, not paths: a token that reads secrets reads all the secrets of its add-on. To separate the secrets of different applications, give each one its own add-on.

### Limit in time

A restricted token stays valid as long as its source token. Add `--add-ttl` with a duration or a date to make it expire, here after 30 days:

```bash
biscuit attenuate kms.biscuit --add-ttl 30d \
  --block 'check if operation($op), ["transit.encrypt", "transit.decrypt", "auth.token_lookup_self"].contains($op)' \
  > crypto.biscuit
```

Once it expires, the token answers `403` on every route, `lookup-self` included.

## Validate configuration in CI

A token with the wrong rights, or one pointing to an old add-on, only fails when the first request reaches production. Store the [ID of the expected add-on](/doc/security/kms/#environment-variables) in your CI configuration, such as `KMS_EXPECTED_ADDON_ID=kms_5e6f7a8b`, then add a step to your [CI pipeline](/doc/tools/ci-cd/) that calls `lookup-self`. It checks both the add-on the token addresses and the rights your application needs:

```bash
curl -sS -f -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/auth/token/lookup-self" \
  | jq -e --arg addon "$KMS_EXPECTED_ADDON_ID" \
    '.data.clever_kms.addon_id == $addon and (.data.policies | index("transit.encrypt") and index("kv.read_latest"))'
```

The command fails if the token is invalid, addresses another add-on, or lacks a right, and stops the deployment.
