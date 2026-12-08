---
type: docs
weight: 2
linkTitle: Key management
title: Key management with Transit
description: Encrypt, decrypt, sign, verify, and generate data keys in Secret & Keys (KMS) with the Vault-compatible Transit engine, including post-quantum ML-KEM keys
keywords:
- kms
- key management
- transit
- encryption as a service
- envelope encryption
- digital signature
- hmac
- key rotation
- ml-kem
- post-quantum
---

Key management answers a different question from [secrets management](/doc/security/kms/secrets/): how do you encrypt or sign data without any application ever holding the key? Secret & Keys (KMS) provides a cryptography service compatible with Vault [Transit](/doc/security/kms/#key-concepts), mounted at `transit/`. You create named keys, then call the API to encrypt, decrypt, sign, verify, compute hash-based message authentication codes (HMAC), or generate data keys.

The key material never leaves the service. Your applications only receive ciphertexts and signatures, which you store in your own datastore, next to the data they protect. Without the KMS, a leaked database dump only contains unreadable ciphertexts.

The examples read `VAULT_ADDR` and `VAULT_TOKEN` from your add-on, and send bodies with `Content-Type: application/json`. When a body carries a shell variable, the `curl` examples build it with `jq` to avoid escaped quotes.

> [!NOTE] Secret & Keys (KMS) is in private access
> [Secret & Keys (KMS)](/doc/security/kms/) explains how to get access to it.

## Create a key

Create a key with a `POST` on `transit/keys/<name>`, and an optional type. Without a type, the service creates an `aes256-gcm96` key:

{{< tabs >}}

{{< tab name="curl" >}}

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/transit/keys/customer-data" \
  -d '{"type":"aes256-gcm96"}'
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
vault write transit/keys/customer-data type=aes256-gcm96
```

{{< /tab >}}

{{< /tabs >}}

On an existing key, the call changes nothing, even with another `type`: check `data.type` in the answer. Run it once in your provisioning step rather than on every application start.

> [!NOTE] A typo in a key name creates a new key
> As with Vault, encrypting with a key that doesn't exist creates an Advanced Encryption Standard (AES) key with that name. Create keys when provisioning, and read a key with `GET /v1/transit/keys/customer-data` before encrypting: a typo then fails with `404`.

### Key types

| Type                                     | Encrypt | Sign | HMAC | Use                                                                                             |
| ---------------------------------------- | ------- | ---- | ---- | ----------------------------------------------------------------------------------------------- |
| `aes256-gcm96`                           | Yes     | No   | Yes  | Default. Symmetric encryption and data keys.                                                    |
| `ecdsa-p256`, `ecdsa-p384`, `ecdsa-p521` | No      | Yes  | Yes  | Signatures where your partners require the Elliptic Curve Digital Signature Algorithm (ECDSA).  |
| `ed25519`                                | No      | Yes  | Yes  | Fast signatures, 64 bytes long.                                                                 |
| `hybrid`                                 | Yes     | No   | No   | Post-quantum hybrid encryption, ML-KEM combined with an elliptic curve. Clever Cloud extension. |
| `ml-kem`                                 | Yes     | No   | No   | Post-quantum encryption (Federal Information Processing Standard 203). Clever Cloud extension.  |
| `rsa-2048`, `rsa-3072`, `rsa-4096`       | No      | Yes  | Yes  | Signatures only. Unlike Vault, RSA encryption isn't implemented.                                |

## Encrypt and decrypt

The `plaintext` field contains the base64 encoding of your bytes, not the bytes themselves. Any binary payload works: text, a JSON document, a certificate, or a small file. The ciphertext is a string prefixed with the key version, such as `vault:v1:`:

{{< tabs >}}

{{< tab name="curl" >}}

```bash
CIPHERTEXT=$(jq -n --arg p "$(printf 'hello world' | base64)" '{plaintext: $p}' \
  | curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
    -X POST "$VAULT_ADDR/v1/transit/encrypt/customer-data" -d @- \
  | jq -r .data.ciphertext)
echo "$CIPHERTEXT"
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
CIPHERTEXT=$(vault write -field=ciphertext transit/encrypt/customer-data plaintext="$(printf 'hello world' | base64)")
echo "$CIPHERTEXT"
```

{{< /tab >}}

{{< /tabs >}}

```text
vault:v1:AmKTTxd2jQtsbbvj+P19Ob0T8pJkn6qvyV3sRbv03MppFaN+vho/et7whxibHZO7+OMg+4++j6pe9rLqx0Wjb4BuHvW34IR/
```

Store this ciphertext anywhere, with the name of its key: it's useless without the KMS. Two encryptions of the same plaintext produce different ciphertexts, so an attacker can't spot identical values. To decrypt, send the ciphertext to the same key and decode the base64 answer:

{{< tabs >}}

{{< tab name="curl" >}}

```bash
jq -n --arg c "$CIPHERTEXT" '{ciphertext: $c}' \
  | curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
    -X POST "$VAULT_ADDR/v1/transit/decrypt/customer-data" -d @- \
  | jq -r .data.plaintext | base64 --decode
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
vault write -field=plaintext transit/decrypt/customer-data ciphertext="$CIPHERTEXT" | base64 --decode
```

{{< /tab >}}

{{< /tabs >}}

### Process items in batches

Send many items in one call with `batch_input`. Results come back in the order of the inputs, and each one carries the `reference` of its item:

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/transit/encrypt/customer-data" \
  -d '{"batch_input":[
        {"plaintext":"aGVsbG8=","reference":"row-1"},
        {"plaintext":"d29ybGQ=","reference":"row-2"}
      ]}'
```

One failing item doesn't fail the others: it carries an `error` field. On encrypt and decrypt, a batch with a failed item answers `400`, with its `batch_results`. Parse the results rather than the status alone, or send `"partial_failure_response_code": 207` to soften the status.

## Rotate keys and rewrap data

Rotating a key creates a new version. New ciphertexts use it, and ciphertexts made with older versions still decrypt. To move stored data to the latest version without ever seeing the plaintext, send the old ciphertext to the `rewrap` route, which returns a ciphertext starting with `vault:v2:`. Once every stored ciphertext is rewrapped, set `min_decryption_version` on the key configuration to retire old versions:

{{< tabs >}}

{{< tab name="curl" >}}

```bash
# Rotate the key
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -X POST "$VAULT_ADDR/v1/transit/keys/customer-data/rotate"

# Rewrap a stored ciphertext
jq -n --arg c "$CIPHERTEXT" '{ciphertext: $c}' \
  | curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
    -X POST "$VAULT_ADDR/v1/transit/rewrap/customer-data" -d @-

# Retire version 1
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/transit/keys/customer-data/config" \
  -d '{"min_decryption_version":2}'
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
# Rotate the key
vault write -f transit/keys/customer-data/rotate

# Rewrap a stored ciphertext
vault write transit/rewrap/customer-data ciphertext="$CIPHERTEXT"

# Retire version 1
vault write transit/keys/customer-data/config min_decryption_version=2
```

{{< /tab >}}

{{< /tabs >}}

## Delete a key

As in Vault, a key refuses deletion until you allow it in its configuration. Deleting a key is permanent, since the service can't export or back it up: every ciphertext and wrapped data key it made becomes unreadable. Decrypt this data and encrypt it again under another key first. An application that still encrypts with this name would create a new key, so stop these calls before you delete the key:

{{< tabs >}}

{{< tab name="curl" >}}

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/transit/keys/customer-data/config" \
  -d '{"deletion_allowed":true}'

curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -X DELETE "$VAULT_ADDR/v1/transit/keys/customer-data"
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
vault write transit/keys/customer-data/config deletion_allowed=true
vault delete transit/keys/customer-data
```

{{< /tab >}}

{{< /tabs >}}

## Encrypt large payloads with data keys

Don't send large payloads or files through the KMS. Use [envelope encryption](/doc/security/kms/#key-concepts) instead: ask for a data key, which the service returns as plaintext and wrapped under your Transit key. Encrypt your data locally with the plaintext key, discard it, and store the wrapped key with the data:

{{< tabs >}}

{{< tab name="curl" >}}

```bash
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/transit/datakey/plaintext/customer-data" \
  -d '{"bits":256}'
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
vault write transit/datakey/plaintext/customer-data bits=256
```

{{< /tab >}}

{{< /tabs >}}

The answer holds both halves, as `plaintext` (the base64 of 32 bytes) and `ciphertext` (a `vault:vN:…` string). To read the data back, send the wrapped key to the `decrypt` route to get the plaintext key, then decrypt locally. The `datakey/wrapped/<name>` route only returns the wrapped half, for a process that encrypts later or delegates encryption to another component.

## Sign and verify

Signing works with asymmetric key types. Create a signing key, send base64 input, and get back a `vault:vN:` signature:

{{< tabs >}}

{{< tab name="curl" >}}

```bash
# Create a signing key
curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/transit/keys/invoice-signing" \
  -d '{"type":"ed25519"}'

# Sign
SIGNATURE=$(curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/transit/sign/invoice-signing" \
  -d '{"input":"aGVsbG8gd29ybGQ="}' | jq -r .data.signature)

# Verify
jq -n --arg s "$SIGNATURE" '{input: "aGVsbG8gd29ybGQ=", signature: $s}' \
  | curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
    -X POST "$VAULT_ADDR/v1/transit/verify/invoice-signing" -d @-
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
# Create a signing key
vault write transit/keys/invoice-signing type=ed25519

# Sign
SIGNATURE=$(vault write -field=signature transit/sign/invoice-signing input=aGVsbG8gd29ybGQ=)

# Verify
vault write transit/verify/invoice-signing input=aGVsbG8gd29ybGQ= signature="$SIGNATURE"
```

{{< /tab >}}

{{< /tabs >}}

Verification answers `200` with `{"valid": true}` or `{"valid": false}`: a wrong signature isn't an error. `GET /v1/transit/keys/invoice-signing` returns the `public_key` of each version in Privacy-Enhanced Mail (PEM) format: third parties verify signatures offline with it.

Select the hash with `hash_algorithm` or as a URL suffix: `sha2-224`, `sha2-256`, `sha2-384`, `sha2-512`, `sha3-224`, `sha3-256`, `sha3-384`, `sha3-512`, and `sha1`. Ed25519 ignores this choice, except `sha2-512`, which answers `400`. For ECDSA, `marshaling_algorithm` defaults to `asn1` (Distinguished Encoding Rules, standard base64) and also accepts `jws` (fixed-width `r||s`, URL-safe base64 without padding). Verify with the value you signed with: a signature made under one never validates under the other.

RSA Probabilistic Signature Scheme (PSS) signatures use a salt length equal to the digest length. Signatures made here verify on Vault, but signatures made by Vault with its default `auto` salt report `valid: false` here. If you use both, pass `"salt_length": "hash"` on both sides.

## Compute and verify MACs

HMAC works with every key type except post-quantum ones. Send base64 input to the `hmac` route, and verify the result by sending `hmac` instead of `signature` to the `verify` route:

{{< tabs >}}

{{< tab name="curl" >}}

```bash
HMAC=$(curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
  -X POST "$VAULT_ADDR/v1/transit/hmac/customer-data" \
  -d '{"input":"aGVsbG8gd29ybGQ="}' | jq -r .data.hmac)

jq -n --arg h "$HMAC" '{input: "aGVsbG8gd29ybGQ=", hmac: $h}' \
  | curl -sS -H "X-Vault-Token: $VAULT_TOKEN" -H "Content-Type: application/json" \
    -X POST "$VAULT_ADDR/v1/transit/verify/customer-data" -d @-
```

{{< /tab >}}

{{< tab name="Vault CLI" >}}

```bash
HMAC=$(vault write -field=hmac transit/hmac/customer-data input=aGVsbG8gd29ybGQ=)
vault write transit/verify/customer-data input=aGVsbG8gd29ybGQ= hmac="$HMAC"
```

{{< /tab >}}

{{< /tabs >}}

## Post-quantum keys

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

## Limitations

The engine is always mounted at `transit/`, and some Transit features of Vault, such as derived keys and key export, aren't available. The [reference](/doc/security/kms/reference/#keys-transit) lists these differences with HashiCorp Vault.
