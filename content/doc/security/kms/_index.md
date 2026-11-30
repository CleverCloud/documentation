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

The service speaks the [HashiCorp Vault](https://developer.hashicorp.com/vault/api-docs) HTTP API. You point any stock Vault client at your add-on, set a token and work with the tools you already know: the `vault` CLI, [OpenBao](https://openbao.org/), Python `hvac`, Go `vault/api`, Rust `vaultrs` or plain `curl`. Response envelopes keep the Vault format, so existing parsing code remains reusable.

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
{{< /cards >}}

## Why Secret & Keys (KMS)

### Vault API compatibility, no lock-in

Most of the API surface a client touches behaves like HashiCorp Vault, measured against Vault 2.0.3 where parity is claimed. You keep your SDKs, your CLI habits and your response parsing. The few differences, listed in [Differences with HashiCorp Vault](#differences-with-hashicorp-vault), concern authentication, mounts and some advanced parameters.

### Key material never leaves the service

Transit keys are created, versioned and used inside the KMS. Applications only hold ciphertexts and signatures, which are useless without the service. You can store them anywhere, including in a database that isn't encrypted itself.

### A managed service

A secrets service must stay up when everything else depends on it. Clever Cloud operates the service for you: there is no instance to size, patch or back up. Requests travel over TLS and stored data is encrypted at rest.

### Post-quantum encryption keys

On top of the Vault key types, Secret & Keys (KMS) adds ML-KEM (FIPS 203) and hybrid ML-KEM plus elliptic-curve keys. They protect long-lived ciphertexts against future quantum computers, and let a third party with no KMS credentials encrypt data for you with the public key only. See [Post-quantum keys](/doc/security/kms/keys/#post-quantum-keys).

## Prerequisites

To use Secret & Keys (KMS), you need:

- KMS access enabled for your organisation, on request to [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice)
- [Clever Tools](/doc/cli-reference/) to create the add-on, or the [Console](https://console.clever-cloud.com)
- A Vault-compatible client: the [Vault CLI](https://developer.hashicorp.com/vault/docs/commands), the [OpenBao CLI](https://openbao.org/docs/commands/), an SDK or `curl`

## Create a Secret & Keys (KMS) add-on

Create the add-on from the Console or with Clever Tools, then link it to the applications that need it:

```bash
clever features enable kms
clever addon create kms my-secrets
clever service link-addon my-secrets
```

The add-on is immediately available. The KMS itself never issues credentials: there is no login step, the tokens arrive with the add-on. They're long base64 strings based on [Eclipse Biscuit](https://www.biscuitsec.org/).

## Environment variables

The add-on exposes its endpoint and tokens through environment variables named after the Vault ones. The Vault CLI, OpenBao and most SDKs read `VAULT_ADDR` and `VAULT_TOKEN` automatically, so a linked application connects without extra configuration.

| Name                | Description                                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------- |
| `VAULT_ADDR`        | Full URL of the KMS endpoint, scheme and port included                                            |
| `VAULT_ADMIN_TOKEN` | Token with the `admin` grant, which adds sealing and unsealing your tenant to the `tenant` rights |
| `VAULT_HOST`        | Hostname of the KMS endpoint                                                                      |
| `VAULT_PORT`        | Port of the KMS endpoint                                                                          |
| `VAULT_TOKEN`       | Token with the `tenant` grant, for every secret and key operation of your applications            |

Your applications only need `VAULT_TOKEN`. Keep `VAULT_ADMIN_TOKEN` for operator tooling and break-glass procedures, as described in [Token rights](#token-rights). To work from your computer, load them in your shell with the add-on ID returned at creation or listed by `clever addon list`:

```bash
source <(clever addon env addon_9f8e7d6c --format shell)
```

## Connect your application

Send the token in the `X-Vault-Token` header or as `Authorization: Bearer`. The service reads both, so use whichever your SDK already sets. There is no session to open and no token to renew.

The token, not the URL, selects the tenant. Everything behind the endpoint is scoped to the add-on your token addresses: two add-ons that use the same path see different data. Namespaces sent with the `X-Vault-Namespace` header are ignored.

{{< tabs >}}

{{< tab name="curl" >}}

```bash
# plaintext is the base64 of the bytes to encrypt, here "hello world"
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" \
  -X POST "$VAULT_ADDR/v1/transit/encrypt/my-key" \
  -d '{"plaintext":"aGVsbG8gd29ybGQ="}'
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
vault kv put -mount=secret demo password=hunter2
vault kv get -mount=secret demo
vault write -f transit/keys/my-key
vault write transit/encrypt/my-key plaintext=aGVsbG8gd29ybGQ=
```

`vault login` only works with the token method, every other method answers `404`:

```bash
echo "$VAULT_TOKEN" | vault login -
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
assert client.is_authenticated()  # calls lookup-self, False on 403

resp = client.secrets.transit.encrypt_data(name="my-key", plaintext="aGVsbG8gd29ybGQ=")
print(resp["data"]["ciphertext"])
```

{{< /tab >}}

{{< tab name="Go (vault/api)" >}}

```go
cfg := api.DefaultConfig()
cfg.Address = os.Getenv("VAULT_ADDR")
client, err := api.NewClient(cfg)
if err != nil {
    return err
}

client.SetToken(os.Getenv("VAULT_TOKEN")) // instead of a login round-trip

secret, err := client.Logical().Write("transit/encrypt/my-key", map[string]interface{}{
    "plaintext": "aGVsbG8gd29ybGQ=",
})
```

{{< /tab >}}

{{< tab name="Rust (vaultrs)" >}}

```rust
use vaultrs::client::{Client, VaultClient, VaultClientSettingsBuilder};

let settings = VaultClientSettingsBuilder::default()
    .address(std::env::var("VAULT_ADDR")?)
    .token(std::env::var("VAULT_TOKEN")?) // instead of a login helper
    .build()?;
let client = VaultClient::new(settings)?;

let me = client.lookup().await?; // GET /v1/auth/token/lookup-self
assert!(me.policies.iter().any(|p| p == "transit.encrypt"));
```

{{< /tab >}}

{{< /tabs >}}

Don't schedule token renewal. Every response carries `lease_duration: 0`, and that value is correct: nothing is leased, and the API exposes no `renew-self` route. If your code renews a lease at 80% of its duration, remove that code and treat a `403` as the signal to fetch a fresh token from the place you got the first one.

## Check your token

The `lookup-self` route needs no right and tells you exactly what the token can do. Call it first when a request is refused, and once in your CI pipeline so a misconfigured token fails loudly:

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/auth/token/lookup-self" | jq .data
```

```json
{
  "accessor": "75a4232f3ab36575a7f22ff047fd569b…",
  "policies": [
    "kv.read_latest", "kv.write", "kv.list", "transit.create_key", "transit.encrypt", "transit.decrypt",
    "sys.seal_status", "sys.list_mounts", "sys.read_mount", "auth.token_lookup_self"
  ],
  "ttl": 0,
  "expire_time": null,
  "renewable": false,
  "clever_kms": {
    "org_id": "orga_1a2b3c4d",
    "addon_id": "addon_9f8e7d6c",
    "lifetime_managed_here": false
  }
}
```

| Field                 | How to read it                                                                                                                                                     |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `accessor`            | A non-secret handle. Quote it in a support request instead of the token.                                                                                           |
| `clever_kms.addon_id` | The add-on this token addresses. Check it first when calls succeed but the data isn't where you expect: an old token keeps talking to the old add-on.              |
| `policies`            | The operations this token may call, named by right. A call missing from this list answers `403`. The four `sys.*` and `auth.*` entries are present on every token. |
| `ttl`, `expire_time`  | Always `0` and `null`. The service enforces any expiry built into the token but can't read the date out of it, so it doesn't report one.                           |

A token that only lists the four baseline entries authenticates, then gets refused everywhere. If you see this, send the output to whoever provisions your add-on.

## Token rights

Authorization lives inside the token. Each operation maps to a named right, about thirty in total, and the service checks the token for it on every call. Tokens are issued with one of two grants:

- `tenant`: every data-plane operation on your add-on, which covers all of KV v2 (read, write, list, history, delete, undelete, destroy) and all of Transit (create, rotate, encrypt, decrypt, sign, verify, HMAC, data keys, random bytes, delete and trim keys). Applications receive this token.
- `admin`: everything in `tenant`, plus sealing and unsealing your own tenant through `sys/seal` and `sys/unseal`. Reserve it for operator tooling and break-glass procedures.

Sealing applies to your tenant only, not to the whole cluster. A sealed tenant answers `503` on every route until an `admin` token unseals it.

> [!WARNING] Treat the tenant token as a master credential
> A workload holding a `tenant` token can also create, rotate and delete keys, and enumerate every secret name. Keep it in your application environment, never in code or logs.

## Handle errors

Branch on the status code, never on the message text. The service never answers `401`: every token problem is a `403`, as with Vault.

| Status                       | Meaning                                                                                                            | What to do                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| `400`                        | The request is malformed, or names a Vault parameter the service doesn't implement. The message names it.          | Fix the request. Parameters set to their Vault default value are always accepted. |
| `403`                        | The token is invalid or revoked, or it's valid but lacks the right. Both cases are deliberately indistinguishable. | Fetch a fresh token once. If it's refused too, check `lookup-self`.               |
| `403` with `not provisioned` | The token is valid, but the add-on it names has never been provisioned on this deployment.                         | Compare `clever_kms.addon_id` with the add-on you meant.                          |
| `404`                        | Authorization succeeded, but nothing exists at that path, or the version is deleted or destroyed.                  | Don't re-authenticate: a client that refreshes its token on `404` loops forever.  |
| `503`                        | The tenant or the cluster is sealed, or storage is unreachable.                                                    | Retry with backoff. A new token doesn't help.                                     |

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

| Area             | Behaviour in Secret & Keys (KMS)                                                                                                                                                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Health           | `/v1/sys/health` and `/v1/sys/seal-status` require a token. Use `GET /version` for an unauthenticated probe.                                                                                                                                                      |
| KV v2            | No `PATCH`, no `subkeys`, no per-secret configuration. `custom_metadata` is dropped. `created_by` fields reflect the calling token, not the original writer.                                                                                                      |
| Login and tokens | No `auth/*/login`, no renew, no revoke, no token creation. Set the token directly. `lookup-self` works.                                                                                                                                                           |
| Metrics          | Not exposed under `sys/metrics`. The platform operates Prometheus metrics on a separate administration listener.                                                                                                                                                  |
| Mounts           | Fixed: `secret/`, `transit/` and `sys/`. You can't create, move or tune mounts, so a KV engine at another path is unreachable.                                                                                                                                    |
| Policies         | No policy store: `sys/policies` and `sys/capabilities-self` answer `404`. The `policies` array of `lookup-self` lists operations, not policy names.                                                                                                               |
| Seal             | `sys/seal` and `sys/unseal` act on your tenant, not on the cluster.                                                                                                                                                                                               |
| Tenancy          | The token chooses the add-on, not the URL. `X-Vault-Namespace` is ignored.                                                                                                                                                                                        |
| Transit          | No derived keys (`context`), convergent encryption, `associated_data`, export, import or backup: these parameters answer `400` instead of being silently ignored. RSA keys sign but don't encrypt. ML-KEM and hybrid keys are an extension that Vault can't read. |
