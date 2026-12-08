---
type: docs
linkTitle: Post-quantum keys
title: Post-quantum keys
description: Encrypt data with ML-KEM and hybrid post-quantum keys in Secret & Keys (KMS), let third parties encrypt for you, and protect long-term archives
keywords:
- kms
- post-quantum
- ml-kem
- hybrid encryption
- x-wing
---

> [!NOTE] Secret & Keys (KMS) is in private access
> [Secret & Keys (KMS)](/doc/security/kms/) explains how to get access to it.

Secret & Keys (KMS) adds [ML-KEM](/doc/security/kms/#key-concepts) and hybrid ML-KEM plus elliptic-curve keys for encryption. They serve two purposes. First, a party with no KMS credentials can encrypt data for you with the public key only and standard primitives, while decryption stays in the KMS. Second, they protect stored ciphertexts against an attacker who records them now to decrypt them with a quantum computer later.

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

The other hybrid combination is ML-KEM-1024 with P-384. Encrypt, decrypt, rewrap, data keys, and batches then work as with AES keys, while sign, verify, and HMAC answer `400`. Encrypt never creates these key types automatically: create the key first. Each message carries 0.8 to 1.7 KB of overhead, against 61 bytes for AES.

The key read returns the public key: `public_key` in PEM for pure ML-KEM keys, `hybrid_public_key` in base64 for hybrid keys. To write an offline encryptor in any language, ask [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice) for the integration guide, which describes the ciphertext format.

> [!NOTE] Post-quantum keys are a one-way choice
> Vault has no ML-KEM support. A Vault instance you fall back to later can't read these keys, or any ciphertext made with them.

## Collect data from third parties and protect long-term archives

With a [post-quantum key](/doc/security/kms/post-quantum/), you give partners, devices, or a browser form only the public key, and the ciphertext format that [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice) provides. They encrypt data with standard primitives and need no KMS credential: only your KMS decrypts. Data in transit through intermediaries, queues, or email stays unreadable until it reaches you.

The same keys protect archives that must stay confidential for many years, such as medical records or legal documents. They resist an attacker who stores ciphertexts to decrypt them once a quantum computer exists. Hybrid keys combine a lattice-based algorithm with a classical elliptic curve, so the protection holds as long as either algorithm resists.
