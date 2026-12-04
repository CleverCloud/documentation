---
type: docs
weight: 3
linkTitle: Use cases
title: Secret & Keys (KMS) use cases
description: Patterns to protect application credentials, personal data, files, signed documents and long-term archives with Secret & Keys (KMS)
keywords:
- kms
- use cases
- field-level encryption
- envelope encryption
- pseudonymisation
- credential rotation
- document signing
- post-quantum
---

The patterns below combine the two engines of Secret & Keys (KMS). The first ones rely on [secrets management](/doc/security/kms/secrets/) to keep credentials out of your code. The next ones rely on [key management](/doc/security/kms/keys/) to protect data that stays in your own databases, buckets or messages.

## Centralise application credentials

Your applications need passwords and tokens to reach their dependencies: a payment provider API key, an SMTP password, the credentials of an external database. Instead of copying them into environment variables of each application, store them once under a path per application and environment, such as `billing/production/stripe`. Each application then only needs `VAULT_ADDR` and `VAULT_TOKEN`, and reads the rest at startup:

```python
import os
import hvac

client = hvac.Client(url=os.environ["VAULT_ADDR"], token=os.environ["VAULT_TOKEN"])
secret = client.secrets.kv.v2.read_secret_version(path="billing/production/stripe", mount_point="secret")
stripe_api_key = secret["data"]["data"]["api_key"]
```

Every change creates a new version with a timestamp, so you know when a credential changed. Use [compare-and-set](/doc/security/kms/secrets/#avoid-concurrent-overwrites) when an automated job rotates the value, so two jobs never overwrite each other.

## Rotate a compromised credential

When a credential leaks, write the new value as a new version, then soft-delete the compromised version. Reads answer `404` on a deleted latest version instead of serving the previous one, so a rotated credential never comes back by accident. If the new value turns out to be wrong, undelete the right version explicitly. Once the incident is closed, destroy the compromised version so no backup or history keeps it.

## Encrypt personal data at the field level

Encryption at rest protects disks, but anyone with database access still reads every column. For personal data such as social security numbers, IBANs or health information, encrypt the sensitive fields in your application with a Transit key before writing them, and store the ciphertext in your [PostgreSQL](/doc/deploy/databases/postgresql/) or [MySQL](/doc/deploy/databases/mysql/) database:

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

A database dump, a replica or a misconfigured backup then only exposes ciphertexts. Use [batches](/doc/security/kms/keys/#process-items-in-batches) to encrypt existing rows during a migration. Rotate the key on a regular schedule, then run a background job that [rewraps](/doc/security/kms/keys/#rotate-keys-and-rewrap-data) stored ciphertexts and sets `min_decryption_version` once it's done.

## Encrypt files and backups with envelope encryption

Documents, exports and database backups are too large to go through the KMS. Request a [data key](/doc/security/kms/keys/#encrypt-large-payloads-with-data-keys) for each file, encrypt the file locally with the plaintext key, and upload the encrypted file to [Cellar](/doc/deploy/storage/cellar/) with the wrapped key as metadata or as a companion object. The plaintext key only lives in memory for the duration of the operation.

To read a file, send its wrapped key to the `decrypt` route and decrypt locally. Rotating the Transit key and rewrapping the data keys doesn't require re-encrypting the files themselves, which keeps rotation cheap even for terabytes of data.

## Sign documents and webhooks

Invoices, contracts, exported reports or outgoing webhooks need proof of origin and integrity. Create an `ed25519` or ECDSA key and sign a hash of each document with the `sign` route. Publish the public key returned by the key read, so your customers and partners verify signatures offline, without any access to your KMS.

The private key never leaves the service, so a compromised application server can request signatures while it runs but can't steal the key. Rotating the key creates a new version, and each signature carries the version that produced it, so old documents keep verifying.

## Pseudonymise identifiers

Analytics, logs or data shared with a partner often need a stable identifier for a person without exposing their email address or customer number. An HMAC computed with a Transit key gives the same output for the same input, so you can join or count records, while nobody can recompute or reverse it without the key. Store the HMAC instead of the raw identifier in the datasets that don't need it.

## Collect data from third parties and protect long-term archives

With a [post-quantum key](/doc/security/kms/keys/#post-quantum-keys), you give partners, devices or a browser form only the public key. They encrypt data for you with standard primitives and need no KMS credential, while decryption stays in your KMS. Data in transit through intermediaries, queues or email remains unreadable until it reaches your application.

The same keys protect archives that must stay confidential for many years, such as medical records or legal documents, against an attacker who stores ciphertexts today to decrypt them with a quantum computer later. Hybrid keys combine ML-KEM with a classical elliptic curve, so the protection holds as long as either algorithm resists.

## Validate configuration in CI

A token with the wrong rights, or one pointing to an old add-on, only fails when the first request reaches production. Store the ID of the expected add-on in your CI configuration, such as `KMS_EXPECTED_ADDON_ID=kms_5e6f7a8b`, then add a step to your [CI pipeline](/doc/tools/ci-cd/) that calls `lookup-self`. It checks both the add-on the token addresses and the rights your application needs:

```bash
curl -sS -f -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/auth/token/lookup-self" \
  | jq -e --arg addon "$KMS_EXPECTED_ADDON_ID" \
    '.data.clever_kms.addon_id == $addon and (.data.policies | index("transit.encrypt") and index("kv.read_latest"))'
```

The command exits with an error if the token is invalid, addresses another add-on, or lacks one of the rights, which stops the deployment before it ships. The add-on ID starts with `kms_`: read it from the `clever_kms.addon_id` field of a known-good token, as the [reference](/doc/security/kms/reference/#check-your-token) shows.
