---
type: docs
linkTitle: Secret & Keys
title: Secret & Keys (KMS)
description: Store application secrets and manage encryption and signing keys in a managed, Vault-compatible service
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
aliases:
- /doc/addons/kms
- /doc/kms
- /doc/services/kms
---

Secret & Keys (KMS) answers two distinct security needs from a single add-on. Secrets management keeps the sensitive values your applications read, such as database passwords, API tokens or certificates, out of your code and repositories. Key management keeps cryptographic keys inside the service and exposes operations on them instead: your applications encrypt, decrypt, sign and verify through an API, without ever holding the key itself.

The service speaks the [HashiCorp Vault](https://developer.hashicorp.com/vault/api-docs) HTTP API. You point any stock Vault client at your add-on, set a token and work with the tools you already know: the `vault` CLI, [OpenBao](https://openbao.org/), Python `hvac`, Go `vault/api`, Rust `vaultrs` or plain `curl`. The [key concepts](#key-concepts) below define the Vault vocabulary these pages use. Response envelopes keep the Vault format, so existing parsing code remains reusable.

> [!NOTE] Secret & Keys (KMS) is in private alpha
> Access is granted per organisation. Contact [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice) to activate it for yours

## Secrets or keys: two different needs

The two needs look alike because both involve sensitive data, but they don't protect the same thing. With secrets management, the service returns the value you stored: your application needs the actual password to open a database connection. With key management, the service never returns the key: your application sends data and receives ciphertexts or signatures, and the key material stays in the KMS.

|                                | Secrets management                                 | Key management                                                        |
| ------------------------------ | -------------------------------------------------- | --------------------------------------------------------------------- |
| Question it answers            | Where do your applications read their credentials? | How do you encrypt or sign data without exposing the key?             |
| Engine                         | KV v2, mounted at `secret/`                        | Transit, mounted at `transit/`                                        |
| What you send                  | JSON key-value documents                           | Data to encrypt, decrypt, sign, verify or MAC                         |
| What you get back              | The stored value, at any version                   | Ciphertexts, signatures, MACs and data keys, never the key            |
| Where the protected data lives | In the KMS                                         | In your own datastore, as ciphertext                                  |
| Lifecycle                      | Versions, soft delete, undelete, destroy           | Key versions, rotation, rewrap, minimum decryption version            |
| Typical use                    | Database passwords, API tokens, certificates       | Field-level encryption, file encryption, signatures, pseudonymisation |

{{< cards >}}
  {{< card link="/developers/doc/security/kms/secrets" title="Secrets management" subtitle="Store, version and recover application secrets with KV v2" icon="lock-closed" >}}
  {{< card link="/developers/doc/security/kms/keys" title="Key management" subtitle="Encrypt, sign and generate data keys with Transit" icon="key" >}}
  {{< card link="/developers/doc/security/kms/use-cases" title="Use cases" subtitle="Patterns to protect credentials, personal data, files and documents" icon="light-bulb" >}}
  {{< card link="/developers/doc/security/kms/reference" title="Reference" subtitle="Token rights, errors and differences with HashiCorp Vault" icon="book-open" >}}
{{< /cards >}}

## Key concepts

The pages of this section use the vocabulary of HashiCorp Vault. These terms come up throughout:

- **KV v2**: the versioned key-value engine that stores your secrets, mounted at `secret/`. Each write creates a new version of a secret.
- **Transit**: the cryptography engine, mounted at `transit/`. It encrypts, decrypts, signs and verifies data with keys that never leave the service.
- **Envelope encryption**: encrypting data locally with a random data key, then storing that data key encrypted by a Transit key next to the data.
- **Rewrap**: re-encrypting an existing ciphertext with the latest version of its key, without exposing the plaintext.
- **ML-KEM**: a post-quantum key encapsulation mechanism, standardised as FIPS 203.
- **Tenant**: the isolated space of your add-on in the service. Two add-ons never see each other's secrets or keys.
- **Grant**: the set of rights a token carries. Add-on tokens come with the `tenant` or the `admin` grant.
- **Seal and unseal**: sealing locks your tenant, and every request then answers `503` until an `admin` token unseals it. Use it as an emergency stop when you suspect a token leak.

## Why Secret & Keys (KMS)

### Vault API compatibility, no lock-in

Most of the API surface a client touches behaves like HashiCorp Vault, measured against Vault 2.0.3 where parity is claimed. You keep your SDKs, your CLI habits and your response parsing. The few differences, listed in the [reference](/doc/security/kms/reference/#differences-with-hashicorp-vault), concern authentication, mounts and some advanced parameters.

### Key material never leaves the service

Transit keys are created, versioned and used inside the KMS. Applications only hold ciphertexts and signatures, which are useless without the service. You can store them anywhere, including in a database that isn't encrypted itself.

### A managed service

A secrets service must stay up when everything else depends on it. Clever Cloud operates the service for you: there is no instance to size, patch or back up. Requests travel over TLS and stored data is encrypted at rest.

### Post-quantum encryption keys

On top of the Vault key types, Secret & Keys (KMS) adds ML-KEM and hybrid ML-KEM plus elliptic-curve keys. They protect long-lived ciphertexts against future quantum computers, and let a third party with no KMS credentials encrypt data for you with the public key only. See [Post-quantum keys](/doc/security/kms/keys/#post-quantum-keys).

## Prerequisites

To use Secret & Keys (KMS), you need:

- KMS access enabled for your organisation, on request to [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice)
- [Clever Tools](/doc/cli-reference/) to create the add-on, or the [Console](https://console.clever-cloud.com)
- `curl` and `jq`, or a Vault-compatible client such as the [Vault CLI](https://developer.hashicorp.com/vault/docs/commands), the [OpenBao CLI](https://openbao.org/docs/commands/) or an SDK

## Quick start

{{% steps %}}

### Create the add-on

Create the add-on in the organisation where KMS access is enabled, from the Console or with Clever Tools. Replace `orga_1a2b3c4d` with the ID or the name of your organisation:

```bash
clever addon create kms my-secrets --org orga_1a2b3c4d
```

The add-on is immediately available. The KMS never issues credentials itself: there is no login step, and the tokens arrive with the add-on.

### Load its environment variables

To work from your computer, load the [environment variables](#environment-variables) of the add-on in your shell, with the add-on ID returned at creation or listed by `clever addon list`:

```bash
source <(clever addon env addon_9f8e7d6c --format shell)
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

curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/transit/encrypt/customer-data" \
  -d "{\"plaintext\":\"$(printf 'hello world' | base64)\"}" | jq -r .data.ciphertext
```

The answer is a ciphertext such as `vault:v1:8SDd3WHDOjf7mq…`, that you store in your own datastore. [Key management](/doc/security/kms/keys/) explains how to decrypt it, rotate the key and sign data.

{{% /steps %}}

## Environment variables

The add-on exposes its endpoint and tokens through environment variables named after the Vault ones. The Vault CLI, OpenBao and most SDKs read `VAULT_ADDR` and `VAULT_TOKEN` automatically, so an application linked to the add-on with `clever service link-addon my-secrets` connects without extra configuration.

| Name                | Description                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| `VAULT_ADDR`        | Full URL of the KMS endpoint, scheme and port included                                            |
| `VAULT_ADMIN_TOKEN` | Token with the `admin` grant, which adds sealing and unsealing your tenant to the `tenant` rights |
| `VAULT_HOST`        | Hostname of the KMS endpoint                                                                      |
| `VAULT_PORT`        | Port of the KMS endpoint                                                                          |
| `VAULT_TOKEN`       | Token with the `tenant` grant, for every secret and key operation of your applications            |

Your applications only need `VAULT_TOKEN`. Keep `VAULT_ADMIN_TOKEN` for operator tooling and emergency procedures, as described in [Token rights](/doc/security/kms/reference/#token-rights).

## Connect your application

Send the token in the `X-Vault-Token` header or as `Authorization: Bearer`. The service reads both, so use whichever your SDK already sets. There is no session to open and no token to renew. Each example below reads the secret written in the [quick start](#quick-start).

The token, not the URL, selects the tenant. Everything behind the endpoint is scoped to the add-on your token addresses: two add-ons that use the same path see different data. Namespaces sent with the `X-Vault-Namespace` header are ignored.

{{< tabs >}}

{{< tab name="curl" >}}

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/secret/data/app/db" | jq -r .data.data.password
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

The Vault CLI reads `VAULT_ADDR` and `VAULT_TOKEN` from the environment, so no login is needed. `vault login` only works with the token method, every other method answers `404`:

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
client, err := api.NewClient(cfg)
if err != nil {
    return err
}

client.SetToken(os.Getenv("VAULT_TOKEN")) // instead of a login round-trip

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

Before you ship, check that the token addresses the right add-on and carries the rights you need, as the [reference](/doc/security/kms/reference/#check-your-token) explains. It also covers error handling and the differences with HashiCorp Vault.
