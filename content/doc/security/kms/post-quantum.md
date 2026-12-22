---
type: docs
linkTitle: Post-quantum keys
title: Post-quantum keys with ML-KEM
description: Encrypt data with ML-KEM and hybrid post-quantum keys in Secrets & Keys (KMS), let third parties encrypt for you, and protect long-term archives
keywords:
- kms
- post-quantum
- ml-kem
- hybrid encryption
- x-wing
---

Secrets & Keys (KMS) extends the Vault key types with post-quantum encryption keys. They rely on the Module-Lattice-Based Key-Encapsulation Mechanism (ML-KEM), which the Federal Information Processing Standard (FIPS) 203 defines. Hybrid keys combine it with an elliptic curve.

A party without KMS credentials can encrypt data for you with the public key only and standard primitives, while decryption stays in the KMS. These keys also protect stored ciphertexts against an attacker who records them now to decrypt them with a quantum computer later.

Choosing these keys is a one-way decision: the Transit engines of HashiCorp Vault and OpenBao have no ML-KEM keys. If you move to one of them later, it can't read these keys, or any ciphertext made with them.

> [!NOTE] Secrets & Keys (KMS) is in private access
> [Secrets & Keys (KMS)](/doc/security/kms/) explains how to get access to it.

## Create a post-quantum key

Encrypt never creates these keys automatically: first create a pure ML-KEM key, with a parameter set of 512, 768, or 1024, or a hybrid key:

```bash
# Pure ML-KEM, parameter_set 512, 768, or 1024
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/transit/keys/partner-inbox" \
  -d '{"type":"ml-kem","parameter_set":"768"}'

# Hybrid ML-KEM-768 + X25519 (X-Wing)
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/transit/keys/archive" \
  -d '{"type":"hybrid","hybrid_key_type_pqc":"ml-kem","parameter_set":"768","hybrid_key_type_ec":"x25519"}'
```

For the other hybrid combination, ML-KEM-1024 with P-384, set `parameter_set` to `1024` and `hybrid_key_type_ec` to `p384`.

## Use the keys

Encrypt, decrypt, rewrap, data keys, and batches work as with [Advanced Encryption Standard (AES) keys](/doc/security/kms/keys/#encrypt-and-decrypt). Sign, verify, and hash-based message authentication codes (HMAC) answer `400`. Each message carries 0.8 to 1.7 KB of overhead, against 61 bytes for AES.

## Let third parties encrypt for you

The key read returns a public key for each version: `public_key` in Privacy-Enhanced Mail (PEM) format for pure ML-KEM keys, `hybrid_public_key` in base64 for hybrid keys. The other field stays empty:

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" "$VAULT_ADDR/v1/transit/keys/partner-inbox" | jq -r '.data.keys[(.data.latest_version|tostring)].public_key'
```

Give partners, devices, or a browser form only this public key, and the ciphertext format. After a [rotation](/doc/security/kms/keys/#rotate-keys-and-rewrap-data), give them the new public key. To write an offline encryptor in any language, ask [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice) for the integration guide that describes it.

Partners encrypt data with standard primitives and need no KMS credential: only your KMS decrypts. Data in transit through intermediaries, queues, or email stays unreadable until it reaches you.

## Protect long-term archives

Some archives must stay confidential for many years, such as medical records or legal documents. An attacker can store their ciphertexts to decrypt them once a quantum computer exists: encrypt these archives with a post-quantum key. Hybrid keys combine ML-KEM with a classical elliptic curve, so the protection holds as long as either algorithm resists.
