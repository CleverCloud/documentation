---
type: docs
weight: 3
linkTitle: Use cases
title: Secret & Keys (KMS) use cases
description: Patterns to protect application credentials, personal data, files, signed documents, and long-term archives with Secret & Keys (KMS)
keywords:
- kms
- use cases
- field-level encryption
- envelope encryption
- pseudonymization
- credential rotation
- document signing
- post-quantum
---

These patterns combine the two engines of Secret & Keys (KMS). The first ones use [secrets management](/doc/security/kms/secrets/) to keep credentials out of your code. The next ones use [key management](/doc/security/kms/keys/) to protect data in your own databases, buckets, or messages, and the last one checks your setup in CI.

> [!NOTE] Secret & Keys (KMS) is in private access
> [Secret & Keys (KMS)](/doc/security/kms/) explains how to get access to it.

## Centralize application credentials

Your applications need passwords and tokens to reach their dependencies: a payment provider API key, an SMTP password, or the credentials of an external database. Store them once, under a path per application such as `billing/stripe`, instead of copying them into each application. Each application then needs only `VAULT_ADDR` and `VAULT_TOKEN`, and reads the rest at startup. A `tenant` token reads every secret of its add-on, so use one add-on per environment, or per group of applications that may share secrets. Give each application a [read-only token](/doc/security/kms/reference/#restrict-a-token):

```python
import os
import hvac

client = hvac.Client(url=os.environ["VAULT_ADDR"], token=os.environ["VAULT_TOKEN"])
secret = client.secrets.kv.v2.read_secret_version(path="billing/stripe", mount_point="secret", raise_on_deleted_version=True)
stripe_api_key = secret["data"]["data"]["api_key"]
```

Every change creates a new version with a timestamp, so you know when a credential changed. Use [compare-and-set](/doc/security/kms/secrets/#avoid-concurrent-overwrites) when an automated job rotates the value, so two jobs never overwrite each other.

## Rotate a compromised credential

When a credential leaks, write the new value as a new version, then soft-delete the compromised version. Reads serve the new version. If you delete it later, reads answer `404` instead of falling back to an older one, so a compromised credential never comes back by accident. Once you close the incident, destroy the compromised version to erase its value from the history.

## Encrypt personal data at the field level

Encryption at rest protects disks, but anyone with database access reads every column. For personal data such as social security numbers, IBANs, or health data, encrypt the sensitive fields with a Transit key before writing them. Then store the ciphertext in [PostgreSQL](/doc/deploy/databases/postgresql/) or [MySQL](/doc/deploy/databases/mysql/):

```python
import base64

def encrypt_field(value: str) -> str:
    plaintext = base64.b64encode(value.encode()).decode()
    resp = client.secrets.transit.encrypt_data(name="customer-data", plaintext=plaintext)
    return resp["data"]["ciphertext"]

def decrypt_field(ciphertext: str) -> str:
    resp = client.secrets.transit.decrypt_data(name="customer-data", ciphertext=ciphertext)
    return base64.b64decode(resp["data"]["plaintext"]).decode()
```

A database dump, a replica, or a misconfigured backup then only exposes ciphertexts. Use [batches](/doc/security/kms/keys/#process-items-in-batches) to encrypt existing rows during a migration. Rotate the key from a [scheduled job](/doc/manage/cron/), and have a background job [rewrap](/doc/security/kms/keys/#rotate-keys-and-rewrap-data) stored ciphertexts, then set `min_decryption_version`.

## Encrypt files and backups with envelope encryption

Documents, exports, and database backups are too large to go through the KMS. Request a [data key](/doc/security/kms/keys/#encrypt-large-payloads-with-data-keys) for each file, and encrypt the file locally with the plaintext key. Upload the encrypted file to [Cellar](/doc/deploy/storage/cellar/), with the wrapped key as metadata or as a companion object. The plaintext key only lives in memory for the duration of the operation.

To read a file, send its wrapped key to the `decrypt` route and decrypt locally. Rotating the Transit key and rewrapping the data keys doesn't require re-encrypting the files themselves, which keeps rotation cheap even for terabytes of data.

## Sign documents and webhooks

Invoices, contracts, exported reports, or outgoing webhooks need proof of origin and integrity. Create an `ed25519` or Elliptic Curve Digital Signature Algorithm (ECDSA) key, and sign a hash of each document with the `sign` route. Publish the public key returned by the key read, so your customers and partners verify signatures offline, without any access to your KMS.

The private key never leaves the service, so a compromised application server can request signatures while it runs but can't steal the key. Rotating the key creates a new version, and each signature carries the version that produced it, so old documents keep verifying.

## Pseudonymize identifiers

Analytics, logs, or data shared with a partner often need a stable identifier for a person, without exposing their email address or customer number. With a Transit key, a hash-based message authentication code (HMAC) maps the same input to the same output, so you can join or count records. Nobody can recompute or reverse it without the key. Store the HMAC instead of the raw identifier in the datasets that don't need it. Use a dedicated key that you never rotate: after a rotation, the same input gives another HMAC.

## Collect data from third parties and protect long-term archives

With a [post-quantum key](/doc/security/kms/keys/#post-quantum-keys), you give partners, devices, or a browser form only the public key, and the ciphertext format that [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice) provides. They encrypt data with standard primitives and need no KMS credential: only your KMS decrypts. Data in transit through intermediaries, queues, or email stays unreadable until it reaches you.

The same keys protect archives that must stay confidential for many years, such as medical records or legal documents. They resist an attacker who stores ciphertexts to decrypt them once a quantum computer exists. Hybrid keys combine a lattice-based algorithm with a classical elliptic curve, so the protection holds as long as either algorithm resists.

## Validate configuration in CI

A token with the wrong rights, or one pointing to an old add-on, only fails when the first request reaches production. Store the ID of the expected add-on in your CI configuration, such as `KMS_EXPECTED_ADDON_ID=kms_5e6f7a8b`, then add a step to your [CI pipeline](/doc/tools/ci-cd/) that calls `lookup-self`. It checks both the add-on the token addresses and the rights your application needs:

```bash
curl -sS -f -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/auth/token/lookup-self" \
  | jq -e --arg addon "$KMS_EXPECTED_ADDON_ID" \
    '.data.clever_kms.addon_id == $addon and (.data.policies | index("transit.encrypt") and index("kv.read_latest"))'
```

The command fails if the token is invalid, addresses another add-on, or lacks a right, and stops the deployment. The add-on ID starts with `kms_`: Clever Tools shows it as `Real ID` when it creates the add-on, and `clever addon list --format json` returns it as `realId`.
