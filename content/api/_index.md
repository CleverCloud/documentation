---
type: docs
linkTitle: API
title: How to use Clever Cloud API
description: Learn how to use the Clever Cloud API, its authentication methods with API tokens or OAuth 1, available endpoints, and how to access it from multiple tools.
keywords:
- rest api
- authentication
- endpoints
- documentation
- integration
- oauth
- tokens
- developer guide
aliases:
- /api/howto
- /api/session/properties
- /doc/administrate/api-reference
- /doc/api/
- /doc/api/mixins/headers
- /doc/api/session/properties
- /doc/openapi
- /doc/clever-cloud-addons-api/add-ons-api
- /doc/clever-cloud-apis
- /doc/clever-cloud-apis/add-ons-api
- /doc/clever-cloud-apis/cc-api
- /doc/extend/cc-api
- /doc/getting-started/openapi
- /docs/openapi
- /openapi
---

The [Clever Cloud Console](https://console.clever-cloud.com) and [Clever Tools](https://github.com/CleverCloud/clever-tools) allow you to manage your account and products with the same public API you can use for your own services and integrations. This article will explain how to connect to this API and use it.

The [API Reference](/api/swagger/) lists the endpoints with their parameters, request bodies, and response schemas. It's generated from the [OpenAPI specification](https://api.clever-cloud.com/openapi.json) of the API, which you can also use to generate a client or import the endpoints into your own tools.

{{< cards >}}
  {{< card link="/developers/api/swagger/" title="Swagger" subtitle="Browse and try the API endpoints" icon="endpoints" >}}
  {{< card link="https://api.clever-cloud.com/openapi.json" title="JSON Reference" subtitle="Download the OpenAPI specification" icon="code-bracket" >}}
{{< /cards >}}

## Request the API

Clever Cloud's REST API offers two authentication mechanisms to meet different integration needs:

- **API tokens** authenticate requests on behalf of a specific user. These tokens operate similarly to passwords and should be handled with appropriate security measures. API tokens are ideal for personal scripts, CLI tools, and scenarios where you're accessing your own resources. Send them to `https://api.clever-cloud.com`, like any other request.

- **OAuth 1** is designed for third-party applications that need to access Clever Cloud resources on behalf of their users. This authentication flow allows applications to request permissions from users without requiring direct access to their credentials. OAuth 1 is recommended for public applications, services that integrate with multiple user accounts, or any scenario where user delegation is required.

Choose the authentication method that best aligns with your specific integration requirements and security considerations.

Each response carries a `Sozu-Id` header. If you contact the support team about a request, include its value to help them trace it.

### API tokens

Create and manage API tokens in the Console. Creating one requires a password, and the token shows only once: [Account](/doc/account-billing/user/#sign-in-from-your-tools) details these rules.

![Manage API tokens in Clever Cloud Console](/images/console-api-tokens.webp)

[Clever Tools](https://github.com/CleverCloud/clever-tools) provides a `clever tokens` set of commands:

```bash
clever tokens create "CI job Foobar"
clever tokens create "Quick local test" --expiration 1h
```

You can also list or revoke tokens:

```bash
clever tokens -F json
clever tokens revoke api_tokens_xxx
```

Once created, send an API token as a bearer token in the `Authorization` header of your requests:

```bash
curl https://api.clever-cloud.com/v2/self -H "Authorization: Bearer [API_TOKEN]"
```

The API Bridge, `https://api-bridge.clever-cloud.com`, also accepts API tokens, but it's deprecated: use `api.clever-cloud.com`.

### clever curl

`clever curl` is a wrapper around `curl`, it supports the same arguments and handles the authentication automatically for you using the CLI account you're currently logged in with. It's a simple way to make requests to the Clever Cloud API if [Clever Tools](https://github.com/CleverCloud/clever-tools) are installed on your system.

```bash
clever curl https://api.clever-cloud.com/v2/self
clever curl https://api.clever-cloud.com/v2/summary
clever curl https://api.clever-cloud.com/v4/products/zones
```

To target an organisation or an invoice, set their identifiers first:

```bash
ORGANISATION_ID="orga_xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
INVOICE_NUMBER="your-invoice-number"
clever curl "https://api.clever-cloud.com/v2/organisations/${ORGANISATION_ID}/applications" | jq '.[].id'
clever curl "https://api.clever-cloud.com/v4/billing/organisations/${ORGANISATION_ID}/invoices/${INVOICE_NUMBER}.pdf" > invoice.pdf
```

### Official clients/SDKs

You can request the Clever Cloud API from multiple languages through our official clients/SDKs:

- [Go](https://github.com/CleverCloud/clevercloud-client-go)
- [JavaScript](https://github.com/CleverCloud/clever-client.js)
- [Rust](https://github.com/CleverCloud/clevercloud-sdk-rust)

### OAuth1

If you have an application that needs to access Clever Cloud resources on behalf of your users, you can use OAuth1. This is the recommended way to authenticate third-party applications.

- To manage OAuth tokens linked to your account, use the [Clever Cloud Console](https://console.clever-cloud.com/users/me/oauth-tokens)
- A complete working example (Node.js) is available at [github.com/CleverCloud/oauth1-example](https://github.com/CleverCloud/oauth1-example)

#### Create an OAuth consumer

Authenticating this way requires an OAuth consumer, which represents your application and gives you a **consumer key**, its public identifier, and a **consumer secret**, which signs its requests and never goes client-side. Create one from the [Console](https://console.clever-cloud.com) or with the `clever oauth-consumers` command set.

The **base URL** registered on the consumer bounds the `oauth_callback` you pass below: the callback has to sit under that domain, otherwise the authorisation is rejected.

[Login with Clever Cloud](/doc/develop/login-with-clever-cloud/) covers creating consumers, choosing the rights they request, and managing them over time.

#### The OAuth1 flow

Your application must implement the [OAuth 1.0a flow](https://oauth.net/core/1.0a/) (also known as the "OAuth dance"). It consists of three steps: obtaining a request token, redirecting the user for authorization, and exchanging for an access token.

{{% steps %}}

##### Get a request token

Request a temporary token from the API. OAuth parameters can be sent as query string parameters or as a form-encoded body:

- `POST https://api.clever-cloud.com/v2/oauth/request_token_query` — parameters as query string
- `POST https://api.clever-cloud.com/v2/oauth/request_token` — parameters as `application/x-www-form-urlencoded` body

**Required parameters:**

| Parameter                | Description                                                   |
| ------------------------ | ------------------------------------------------------------- |
| `oauth_consumer_key`     | Your consumer key                                             |
| `oauth_signature_method` | `HMAC-SHA512`, `HMAC-SHA1`, or `PLAINTEXT`                    |
| `oauth_signature`        | Request signature (see [Signing requests](#signing-requests)) |
| `oauth_timestamp`        | Current Unix timestamp (seconds)                              |
| `oauth_nonce`            | Unique random string for this request                         |
| `oauth_version`          | Must be `1.0`                                                 |
| `oauth_callback`         | URL to redirect the user to after authorization               |

**Example request** (see [Signing requests](#signing-requests) for how to compute the signature):

```javascript
const url = "https://api.clever-cloud.com/v2/oauth/request_token_query";

const params = {
  oauth_consumer_key: CONSUMER_KEY,
  oauth_signature_method: "HMAC-SHA512",
  oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
  oauth_nonce: crypto.randomUUID().replace(/-/g, ""),
  oauth_version: "1.0",
  oauth_callback: "http://localhost:8080/auth/callback",
};

// buildBaseString and sign are defined in the "Signing requests" section
const baseString = buildBaseString("POST", url, params);
params.oauth_signature = sign(baseString);

const qs = new URLSearchParams(params).toString();
const res = await fetch(`${url}?${qs}`, { method: "POST" });
```

> [!TIP]
> For quick testing, you can use `PLAINTEXT` with curl (percent-encode your consumer secret if it contains non-alphanumeric characters):
>
> ```bash
> curl -X POST "https://api.clever-cloud.com/v2/oauth/request_token_query?\
> oauth_consumer_key=<CONSUMER_KEY>&oauth_signature_method=PLAINTEXT&\
> oauth_signature=<CONSUMER_SECRET>%26&oauth_timestamp=$(date +%s)&\
> oauth_nonce=$(uuidgen)&oauth_version=1.0&\
> oauth_callback=http%3A%2F%2Flocalhost%3A8080%2Fauth%2Fcallback"
> ```

**Response** (`application/x-www-form-urlencoded`)

```text
oauth_token=<REQUEST_TOKEN>&oauth_token_secret=<REQUEST_TOKEN_SECRET>&oauth_callback_confirmed=true
```

Store the `oauth_token_secret` securely server-side — you will need it in step 3.

##### Redirect the user to authorize

Redirect the user's browser to the authorization page with the request token:

```text
https://api.clever-cloud.com/v2/oauth/authorize?oauth_token=<REQUEST_TOKEN>
```

The user logs into Clever Cloud (if not already) and is presented with a permissions form. Available permissions are:

| Permission                                    | Description                                  |
| --------------------------------------------- | -------------------------------------------- |
| `access_organisations`                        | Access organisations                         |
| `access_organisations_bills`                  | Access organisations' bills                  |
| `access_organisations_consumption_statistics` | Access organisations' consumption statistics |
| `access_organisations_credit_count`           | Access organisations' credit count           |
| `access_personal_information`                 | Access personal information                  |
| `manage_organisations`                        | Manage organisations                         |
| `manage_organisations_applications`           | Manage organisations' applications           |
| `manage_organisations_members`                | Manage organisations' members                |
| `manage_organisations_services`               | Manage organisations' add-ons                |
| `manage_personal_information`                 | Manage personal information                  |
| `manage_ssh_keys`                             | Manage SSH keys                              |

You can retrieve this list programmatically with `GET https://api.clever-cloud.com/v2/oauth/rights`.

Once the user approves, the browser is redirected to your `oauth_callback` URL with the following **query string** parameters:

| Parameter        | Description                                        |
| ---------------- | -------------------------------------------------- |
| `oauth_token`    | The request token (must match the one from step 1) |
| `oauth_verifier` | Verification code to exchange for an access token  |

##### Exchange for an access token

Exchange the request token and verifier for an access token. As with step 1, parameters can be sent as query string or form body:

- `POST https://api.clever-cloud.com/v2/oauth/access_token_query` — parameters as query string
- `POST https://api.clever-cloud.com/v2/oauth/access_token` — parameters as `application/x-www-form-urlencoded` body

**Required parameters:**

| Parameter                | Description                                                          |
| ------------------------ | -------------------------------------------------------------------- |
| `oauth_consumer_key`     | Your consumer key                                                    |
| `oauth_signature_method` | Same method as step 1                                                |
| `oauth_signature`        | Request signature (signed with the request token secret from step 1) |
| `oauth_timestamp`        | Current Unix timestamp (seconds)                                     |
| `oauth_nonce`            | Unique random string                                                 |
| `oauth_version`          | `1.0`                                                                |
| `oauth_token`            | The request token from step 1                                        |
| `oauth_verifier`         | The verifier from the callback redirect                              |

**Response** (`application/x-www-form-urlencoded`)

```text
oauth_token=<ACCESS_TOKEN>&oauth_token_secret=<ACCESS_TOKEN_SECRET>&expiration_date=<ISO_8601_DATE>
```

Store both `oauth_token` and `oauth_token_secret` securely — you will need them to sign every subsequent API request.

> [!NOTE]
> Access tokens expire after **3 months** by default. The response includes an `expiration_date` field (ISO 8601 format).

{{% /steps %}}

#### Making authenticated API requests

Once you have the four credentials (consumer key, consumer secret, user token, user token secret), sign every API request using the `Authorization` header:

```text
Authorization: OAuth oauth_consumer_key="<CONSUMER_KEY>", oauth_token="<ACCESS_TOKEN>", oauth_signature_method="HMAC-SHA512", oauth_signature="<SIGNATURE>", oauth_timestamp="<TIMESTAMP>", oauth_nonce="<NONCE>", oauth_version="1.0"
```

**Example** — Fetching the authenticated user's profile:

```javascript
// buildBaseString, sign and authorizationHeader are defined in the "Signing requests" section
const params = {
  oauth_consumer_key: CONSUMER_KEY,
  oauth_signature_method: "HMAC-SHA512",
  oauth_timestamp: Math.floor(Date.now() / 1000).toString(),
  oauth_nonce: crypto.randomUUID().replace(/-/g, ""),
  oauth_version: "1.0",
  oauth_token: ACCESS_TOKEN,
};

const baseString = buildBaseString("GET", "https://api.clever-cloud.com/v2/self", params);
params.oauth_signature = sign(baseString, ACCESS_TOKEN_SECRET);

const res = await fetch("https://api.clever-cloud.com/v2/self", {
  headers: { Authorization: authorizationHeader(params) },
});
const user = await res.json();
```

#### Signing requests

Three signature methods are supported. `HMAC-SHA512` is recommended for production use.

##### PLAINTEXT

The simplest method. The signature is the consumer secret and token secret, percent-encoded per RFC 3986 and joined with `&`:

```javascript
const signature = percentEncode(consumerSecret) + "&" + percentEncode(tokenSecret);
```

For the request token step (where no token secret exists yet), leave the second part empty:

```javascript
const signature = percentEncode(consumerSecret) + "&";
```

> [!NOTE]
> The `percentEncode` function is defined in the [HMAC section below](#hmac-sha1sha512). For secrets containing only alphanumeric characters, `encodeURIComponent` produces the same result.

##### HMAC-SHA1/SHA512

These methods sign a **base string** to ensure the request has not been tampered with. The code snippets below are a JavaScript/Node.js implementation example.

**1.** Define a `percentEncode` helper per RFC 3986:

```javascript
// Like encodeURIComponent, but also encodes !'()*
function percentEncode(str) {
  return encodeURIComponent(str)
    .replace(/[!'()*]/g, c => "%" + c.charCodeAt(0).toString(16).toUpperCase());
}
```

**2.** Define `buildBaseString` — it concatenates the HTTP method, URL, and sorted parameters, all percent-encoded and joined with `&`:

```javascript
function buildBaseString(method, url, params) {
  const sorted = Object.keys(params)
    .filter(k => k !== "oauth_signature")
    .sort()
    .map(k => percentEncode(k) + "=" + percentEncode(params[k]))
    .join("&");
  return method.toUpperCase() + "&" + percentEncode(url) + "&" + percentEncode(sorted);
}
```

The three components are:

- The HTTP method in uppercase (`GET`, `POST`, etc.)
- The base URL (without query string), percent-encoded
- All request parameters (OAuth parameters excluding `oauth_signature`, plus any query string or form body parameters), sorted alphabetically by key — then by value in case of duplicates — formatted as `key=value` pairs joined by `&`, then percent-encoded as a single string

**3.** Define `sign` — it computes an HMAC with the chosen algorithm and returns the base64-encoded result:

```javascript
const { createHmac } = await import("node:crypto");

function sign(baseString, tokenSecret = "") {
  const signingKey = percentEncode(consumerSecret) + "&" + percentEncode(tokenSecret);
  return createHmac("sha512", signingKey).update(baseString).digest("base64");
}
```

**4. Build the Authorization header** with all OAuth parameters (including the signature):

```javascript
function authorizationHeader(params) {
  const pairs = Object.entries(params)
    .map(([k, v]) => percentEncode(k) + '="' + percentEncode(v) + '"')
    .join(", ");
  return "OAuth " + pairs;
}
```

## Versioning and lifecycle

In the API, the `/v2` and `/v4` prefixes name families of routes, not versions of a contract. These routes keep their paths and stay served indefinitely. A new operation on an existing `/v2` or `/v4` resource keeps its prefix.

New resources take no version prefix: routes acting on an organisation or your personal space start with `/tenants/{id}/`.

A route listed in the [API reference](/api/swagger/) is stable, unless its description starts with *Preview*. A stable route evolves through additions, such as new fields, optional parameters, or enum values. Make your clients tolerate the fields and values they don't know, so that additions don't break them.

A route with a breaking change reads the `Clever-API-Version` request header, a date in the `YYYY-MM-DD` format. It answers with the behavior in force on that date, or with its latest behavior when the header is missing. A date before its oldest behavior, or a value that isn't a date, gets a `400` error. To keep a behavior while you update your code, send the date your integration was built against:

```http
GET /tenants/{id}/… HTTP/1.1
Host: api.clever-cloud.com
Clever-API-Version: 2026-12-18
```

The API reference marks deprecated routes. A response given with an older behavior says so with these headers:

- `Deprecation`: the date of the deprecation, as `@` followed by a Unix timestamp
- `Link`: the migration documentation, with `rel="deprecation"`
- `Sunset`: the date this behavior stops being served, once it's decided

For example, if a breaking change of February 1, 2027, replaced the behavior of the request above, the response would repeat the requested date and announce the end of this behavior on January 1, 2028:

```http
HTTP/1.1 200 OK
Clever-API-Version: 2026-12-18
Deprecation: @1801440000
Sunset: Sat, 01 Jan 2028 00:00:00 GMT
Link: <https://www.clever.cloud/developers/changelog/…>; rel="deprecation"
```

To read these headers, add `-i` to a [`clever curl`](#clever-curl) command, or to the `curl` command of your own requests. Log them in your clients, or alert on them, to know which calls to update before the removal date.
