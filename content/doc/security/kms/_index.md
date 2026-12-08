---
type: docs
linkTitle: Secret & Keys
title: Secret & Keys (KMS)
description: Store application secrets and manage encryption and signing keys in a managed, Vault-compatible service, replicated over three data centers in Paris
keywords:
- kms
- key management
- secrets management
- vault compatible
- openbao
- transit
- kv v2
- encryption as a service
- post-quantum
- ml-kem
- high availability
- vault compatibility
- error codes
- seal
aliases:
- /doc/addons/kms
- /doc/kms
- /doc/services/kms
---

Secret & Keys (KMS) answers two distinct security needs from a single add-on. Secrets management keeps the values your applications need out of your code and repositories: database passwords, API tokens, or certificates. Key management keeps cryptographic keys inside the service: your applications encrypt, decrypt, sign, and verify data through an API, without ever holding a key.

The service speaks the [HashiCorp Vault](https://developer.hashicorp.com/vault/api-docs) HTTP API. Point any stock Vault client at your add-on, set a token, and work with the tools you already know: the `vault` CLI, [OpenBao](https://openbao.org/), Python `hvac`, Go `vault/api`, Rust `vaultrs`, or plain `curl`. Responses keep the Vault format, so your parsing code stays the same. The [key concepts](#key-concepts) below define the Vault vocabulary of these pages.

> [!NOTE] Secret & Keys (KMS) is in private access
> Clever Cloud activates it per organisation: ask your sales representative or [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice) to activate it for yours.

## Secrets or keys: two different needs

The two needs look alike because both involve sensitive data, but they don't protect the same thing. With secrets management, the service returns the value you stored: your application needs the actual password to open a database connection. With key management, the service never returns the key. Your application sends data and receives ciphertexts or signatures, while the key material stays in the KMS.

|                                | Secrets management                                 | Key management                                                        |
| ------------------------------ | -------------------------------------------------- | --------------------------------------------------------------------- |
| Question it answers            | Where do your applications read their credentials? | How do you encrypt or sign data without exposing the key?             |
| Engine                         | KV v2, mounted at `secret/`                        | Transit, mounted at `transit/`                                        |
| What you send                  | JSON key-value documents                           | Data to encrypt, decrypt, sign, or verify                             |
| What you get back              | The stored value, at any version                   | Ciphertexts, signatures, MACs, and data keys, never the key           |
| Where the protected data lives | In the KMS                                         | In your own datastore, as ciphertext                                  |
| Lifecycle                      | Versions, soft delete, undelete, destroy           | Key versions, rotation, rewrap, minimum decryption version            |
| Typical use                    | Database passwords, API tokens, certificates       | Field-level encryption, file encryption, signatures, pseudonymization |

[Secrets management](/doc/security/kms/secrets/) and [key management](/doc/security/kms/keys/) detail each engine.

## Key concepts

The pages of this section use the vocabulary of HashiCorp Vault:

| Term                | Meaning                                                                                                                                        |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Envelope encryption | Encrypting data locally with a random data key, then storing this data key, encrypted by a Transit key, next to the data                       |
| Grant               | The set of rights a token carries. Add-on tokens come with the `tenant` or the `admin` grant.                                                  |
| KV v2               | The versioned key-value engine that stores your secrets, mounted at `secret/`. Each write creates a new version of a secret.                   |
| ML-KEM              | Module-Lattice-Based Key-Encapsulation Mechanism, a post-quantum algorithm that the Federal Information Processing Standard (FIPS) 203 defines |
| Rewrap              | Re-encrypting a ciphertext with the latest version of its key, without exposing the plaintext                                                  |
| Seal and unseal     | Sealing locks your tenant: every request answers `503` until an `admin` token unseals it, an emergency stop for a token leak.                  |
| Tenant              | The isolated space of your add-on in the service. Two add-ons never see each other's secrets or keys.                                          |
| Transit             | The cryptography engine, mounted at `transit/`. It encrypts, decrypts, signs, and verifies data with keys it keeps.                            |

## Why Secret & Keys (KMS)

### Vault API compatibility

Most of the API surface a client touches behaves like HashiCorp Vault 2.0.3. You keep your SDKs, your CLI habits, and your response parsing. The few differences, listed [below](#differences-with-hashicorp-vault), concern authentication, mounts, and some advanced parameters. You can read your secrets back at any time, but Transit keys never leave the service: to move away, decrypt your data first.

### Key material never leaves the service

The KMS creates, versions, and uses Transit keys without ever exporting them. Applications only hold ciphertexts and signatures, which are useless without the service. You can store them anywhere, including in a database that isn't encrypted itself.

### A managed service

A secrets service must stay up when everything else depends on it. Clever Cloud operates the service for you: there is no instance to size, patch, or back up. Requests travel over TLS, and the service encrypts stored data at rest.

Your data lives in the `eu-fr-1` region, in Paris, replicated over three data centers by [FoundationDB](https://www.foundationdb.org/), the database behind [Materia KV](/doc/deploy/databases/materia-kv/).

### Post-quantum encryption keys

On top of the Vault key types, Secret & Keys (KMS) adds [post-quantum keys](/doc/security/kms/post-quantum/): ML-KEM keys, and hybrid keys that combine ML-KEM with an elliptic curve. They protect long-lived ciphertexts against future quantum computers, and let a third party encrypt data for you with the public key only. [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice) provides the ciphertext format it needs.

## Prerequisites

To use Secret & Keys (KMS), you need:

- KMS access enabled for your organisation, on request to [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice)
- [Clever Tools](/doc/tools/cli/install/) to create the add-on, or the [Console](https://console.clever-cloud.com)
- `curl` and `jq`, or a Vault-compatible client such as the [Vault CLI](https://developer.hashicorp.com/vault/docs/commands), the [OpenBao CLI](https://openbao.org/docs/commands/), or an SDK

## Quick start

{{% steps %}}

### Create the add-on

Create the add-on from the Console or with Clever Tools, in the organisation where Clever Cloud enabled KMS access. Replace `orga_1a2b3c4d` with the ID or the name of your organisation:

```bash
clever addon create kms my-secrets --org orga_1a2b3c4d
```

Add `--link` and the name of an application to link the add-on to it at creation.

The add-on is immediately available. The KMS never issues credentials itself: there is no login step, and the tokens arrive with the add-on.

### Load its environment variables

To work from your computer, load the [environment variables](#environment-variables) of the add-on in your shell. Use its ID, which starts with `kms_`: Clever Tools shows it as `Real ID` when it creates the add-on. Replace `kms_5e6f7a8b` with it:

```bash
eval "$(clever addon env kms_5e6f7a8b -F shell)"
```

### Write a secret and read it back

The API only accepts JSON bodies, so send the `Content-Type: application/json` header with every request that has one:

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/secret/data/app/db" \
  -d '{"data":{"user":"app","password":"alpha"}}'

curl -sS -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/secret/data/app/db" | jq .data.data
```

```json
{
  "password": "alpha",
  "user": "app"
}
```

### Create a key and encrypt data

Create a Transit key, then send it the base64 encoding of the data to encrypt:

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/transit/keys/customer-data" -d '{}'

jq -n --arg p "$(printf 'hello world' | base64)" '{plaintext: $p}' \
  | curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
    -X POST "$VAULT_ADDR/v1/transit/encrypt/customer-data" -d @- \
  | jq -r .data.ciphertext
```

The answer is a ciphertext such as `vault:v1:AmKTTxd2jQtsbbvj…`, which you store in your own datastore. [Key management](/doc/security/kms/keys/) explains how to decrypt it, rotate the key, and sign data.

{{% /steps %}}

## Environment variables

The add-on exposes its endpoint and tokens through environment variables named after the Vault ones. The Vault CLI, OpenBao, and most SDKs read `VAULT_ADDR` and `VAULT_TOKEN` automatically, so a linked application connects without extra configuration.

| Name                | Description                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| `VAULT_ADDR`        | Full URL of the KMS endpoint, including its scheme and port                                       |
| `VAULT_ADMIN_TOKEN` | Token with the `admin` grant, which adds sealing and unsealing your tenant to the `tenant` rights |
| `VAULT_HOST`        | Hostname of the KMS endpoint                                                                      |
| `VAULT_PORT`        | Port of the KMS endpoint                                                                          |
| `VAULT_TOKEN`       | Token with the `tenant` grant, which your applications use for secrets and keys                   |

Your applications only need `VAULT_TOKEN`. Keep `VAULT_ADMIN_TOKEN` for operator tooling and emergencies, as [Token rights](/doc/security/kms/tokens/#token-rights) explains.

## Manage credentials

The **Dashboard** tab of the add-on in the Console shows its endpoint and lists its credentials. The two default credentials never expire: **Default**, with the `tenant` scope, and **Administrative**, with the `admin` scope. The add-on exposes them as `VAULT_TOKEN` and `VAULT_ADMIN_TOKEN`.

Create a credential to give an application or a CI runner its own token. Name it, choose a lifetime of 30, 90, or 365 days, then copy its value. It gets the `tenant` scope, and stops working at the end of its lifetime. Give it to the application as its `VAULT_TOKEN`, and [restrict it](/doc/security/kms/tokens/#restrict-a-token) to what it needs.

Each credential of the list offers these actions:

| Action               | Effect                                                                                           |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| **Copy**, **Reveal** | Copy or show the value of the credential                                                         |
| **Renew**            | Issue a new value: the current one stops working at once, so update the applications that use it |
| **Revoke**           | Stop the credential at once, except the **Administrative** one, which you can only renew         |

If a token leaks, renew its credential, or revoke it if nothing needs it. Check **show revoked / superseded** to list the values that no longer work.

## Connect your application

Link the add-on to your application with `clever service link-addon my-secrets`, or from the **Service dependencies** tab of the add-on in the Console. Your application gets the environment variables at its next deployment.

Send the token in the `X-Vault-Token` header or as `Authorization: Bearer`. The service reads both, so use whichever your SDK already sets. There is no session to open and no token to renew. Each example below reads the secret written in the [quick start](#quick-start).

The token, not the URL, selects the tenant. Everything behind the endpoint belongs to the add-on your token addresses: two add-ons that use the same path see different data. The service ignores the `X-Vault-Namespace` header.

{{< tabs >}}

{{< tab name="curl" >}}

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/secret/data/app/db" | jq -r .data.data.password
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

The Vault CLI reads `VAULT_ADDR` and `VAULT_TOKEN` from the environment, so you don't need to log in. `vault login` only works with the token method, every other method answers `404`:

```bash
vault kv get -mount=secret -field=password app/db
```

{{< /tab >}}

{{< tab name="Python (hvac)" >}}

```python
import os
import hvac

client = hvac.Client(
    url=os.environ["VAULT_ADDR"],
    token=os.environ["VAULT_TOKEN"],  # instead of client.auth.approle.login(...)
)

secret = client.secrets.kv.v2.read_secret_version(path="app/db", mount_point="secret", raise_on_deleted_version=True)
print(secret["data"]["data"]["password"])
```

{{< /tab >}}

{{< tab name="Go (vault/api)" >}}

```go
cfg := api.DefaultConfig() // reads VAULT_ADDR
client, err := api.NewClient(cfg) // reads VAULT_TOKEN, no login round-trip
if err != nil {
    return err
}

secret, err := client.KVv2("secret").Get(context.Background(), "app/db")
if err != nil {
    return err
}
fmt.Println(secret.Data["password"])
```

{{< /tab >}}

{{< tab name="Rust (vaultrs)" >}}

```rust
use std::collections::HashMap;
use vaultrs::client::{VaultClient, VaultClientSettingsBuilder};
use vaultrs::kv2;

let settings = VaultClientSettingsBuilder::default()
    .address(std::env::var("VAULT_ADDR")?)
    .token(std::env::var("VAULT_TOKEN")?) // instead of a login helper
    .build()?;
let client = VaultClient::new(settings)?;

let secret: HashMap<String, String> = kv2::read(&client, "secret", "app/db").await?;
println!("{}", secret["password"]);
```

{{< /tab >}}

{{< /tabs >}}

Before you ship, check that the token addresses the right add-on and carries the rights you need, as [Tokens](/doc/security/kms/tokens/#check-your-token) explains.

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

The API has no `auth/*/login` route, and no route to renew, revoke, or create tokens: set the token directly. Create credentials in the [Console](#manage-credentials). The service has no policy store: `sys/policies` and `sys/capabilities-self` answer `404`, and the `policies` of `lookup-self` list operations.

### Mounts and tenancy

Engines use fixed mounts: `secret/`, `transit/`, and `sys/`. You can't create, move, or tune mounts, so a tool configured for a KV engine at another path must target `secret/`. The token chooses the add-on, not the URL, and the service ignores the `X-Vault-Namespace` header.

### Secrets (KV v2)

Per-secret settings such as `max_versions`, `cas_required`, and `delete_version_after` aren't stored: writing them to the metadata route answers `400`, whatever their value. The service ignores `custom_metadata` in a `data` write body, as Vault does, but stores it from the metadata route. The `subkeys` and `config` routes aren't available. The `created_by` fields reflect the calling token, not the original writer.

### Keys (Transit)

Creating a key needs a JSON body, even `{}`: `vault write -f transit/keys/<name>` answers `400`. Derived keys (`derived` and `context`), convergent encryption, `associated_data`, and exportable keys aren't available: these parameters answer `400` instead of being silently ignored, unless you set them to their Vault default, such as `false`. Key export, backup, and import aren't available either, nor scheduled rotation with `auto_rotate_period`, nor the `hash` route. RSA keys sign but don't encrypt, even though the key read reports `supports_encryption: true`. [Post-quantum keys](/doc/security/kms/post-quantum/) are an extension that Vault can't read.

### Operations

`/v1/sys/health` answers `403`, even with a token, and `/v1/sys/seal-status` requires one: use `GET /version`, which needs no token, as a liveness probe. `/version` and `vault status` report the version of the service, not a Vault version. `sys/seal` and `sys/unseal` act on your tenant, not on the whole service. Metrics aren't exposed under `sys/metrics`.

## Go Further

{{< cards >}}
  {{< card link="/developers/doc/security/kms/keys" title="Key management" subtitle="Encrypt, sign, and generate data keys with Transit" icon="key" tag="Private access" >}}
  {{< card link="/developers/doc/security/kms/post-quantum" title="Post-quantum keys" subtitle="Encrypt with ML-KEM and hybrid keys, and let third parties encrypt for you" icon="shield-check" tag="Private access" >}}
  {{< card link="/developers/doc/security/kms/secrets" title="Secrets management" subtitle="Store, version, and recover application secrets with KV v2" icon="lock-closed" tag="Private access" >}}
  {{< card link="/developers/doc/security/kms/tokens" title="Tokens" subtitle="Check, restrict, and validate tokens and their rights" icon="identification" tag="Private access" >}}
{{< /cards >}}
