---
title: Otoroshi 18.2 brings MCP Studio, Events Studio, and post-quantum key exchanges
description: Otoroshi 18.2.0 ships LLM extension 0.0.92 with MCP Studio, the event brokers extension 1.2.0 with Events Studio, and extends post-quantum key exchanges to more backends
date: 2026-12-04
tags:
  - addons
  - otoroshi
authors:
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

[Otoroshi v18.2.0](https://github.com/MAIF/otoroshi/releases/tag/v18.2.0) is available on Clever Cloud. Its extensions bring two new consoles, for MCP servers and event APIs, and the gateway extends its support of post-quantum cryptography. It ships LLM extension [0.0.92](https://github.com/cloud-apim/otoroshi-llm-extension/releases/tag/0.0.92) and event brokers extension [1.2.0](https://github.com/cloud-apim/otoroshi-event-brokers-extension/releases/tag/1.2.0).

## MCP Studio

The LLM extension introduces MCP Studio, an experimental console to build, secure, test, and publish Model Context Protocol (MCP) servers for assistants such as Claude or ChatGPT. A server can proxy or combine existing ones, turn an OpenAPI document or a route into tools, and serve tools you define as HTTP calls, JavaScript, or workflows. It can also offer prompts, resources, and interfaces.

You protect each server with API keys or your OAuth2 identity provider, such as [Keycloak](/doc/deploy/services/keycloak/), with scopes per tool and quotas. A playground calls its tools directly, and a chat lets a model use them. To publish a server in ChatGPT, which requires it to be public or protected with OAuth2, the studio checks the rules of the app directory and prepares the submission.

With a [PostgreSQL](/doc/deploy/databases/postgresql/) user analytics exporter, you get dashboards, alerts, and an audit trail of every call. This trail can be sealed with signatures, then anchored in an S3 bucket, such as a Cellar one with [Object Lock](/doc/deploy/storage/cellar/#object-lock), to prove that nobody changed it.

## Events Studio

The event brokers extension introduces Events Studio, a console to expose message brokers as event APIs: ActiveMQ Artemis, Kafka, MQTT, RabbitMQ, Redis, or Pulsar, including your [Pulsar](/doc/deploy/pulsar/) add-ons. A workspace gathers brokers, the channels callers publish and subscribe to, their API keys, and webhooks. Its logs and dashboards use the same PostgreSQL exporter as MCP Studio.

It relies on the new Events gateway plugin, which you can also add to your own routes. One route then serves several channels over HTTP, server-sent events, and WebSocket, and each API key can be limited to some channels and operations.

## Set the domain of the studios

By default, both studios create addresses under the domain of Otoroshi, which doesn't route them to your gateway. Before you create a server or a workspace, set for each studio a [domain](/doc/manage/domain-names/) of the Java application, and how it exposes them:

- `path`: one domain is enough, such as `mcp.example.com/my-server/mcp`
- `subdomain`: each server or workspace has its own domain, as ChatGPT requires

With `subdomain`, add the domain of each server or workspace to the Java application, or a [wildcard domain](/doc/manage/domain-names/#wildcard-domains) with your own certificate. For tests, you can set `cleverapps.io` as the domain of the studio, then add `my-server.cleverapps.io` to the application.

For MCP Studio, set them in the **Danger zone** of the web interface. Events Studio 1.2.0 ignores the domain set there, so use the API of Otoroshi:

```bash
clever features enable operators

OTOROSHI=$(clever otoroshi get yourOtoroshiNameOrId -F json)
API_URL=$(echo "$OTOROSHI" | jq -r .api.url)
API_AUTH=$(echo "$OTOROSHI" | jq -r '"\(.api.user):\(.api.secret)"')

# Set the domain and the exposure, and keep the other settings of Events Studio
curl -s -u "$API_AUTH" "$API_URL/api/globalconfig" | jq '
  "cloud-apim_extensions_EventBrokers" as $key
  | {eventsstudio: {domain: "events.example.com", exposure: "path"}} as $settings
  | [{op: "add", path: "/extensions/\($key)", value: ((.extensions[$key] // {}) * $settings)}]
' | curl -X PATCH -u "$API_AUTH" -H "Content-Type: application/json" -d @- "$API_URL/api/globalconfig"
```

## Self-hosted models and targets

LLM extension 0.0.92 adds providers for the inference servers you host: Docker Model Runner, llama.cpp, LM Studio, LocalAI, SGLang, vLLM, and ZML LLMD. Hetzner joins the cloud providers with text and embedding models. Embedding, decision, moderation, image, audio, video, and OCR models can now spread their calls over several servers, called targets, as text providers do.

From the settings of an AI Studio workspace, you can now protect its endpoint with the Threat Protection Suite, without changing its route.

## Post-quantum key exchanges

An attacker can record encrypted traffic now, and decrypt it once a quantum computer can break it. Hybrid key exchanges prevent it: they combine a classical algorithm with ML-KEM, the post-quantum standard of NIST, and stay safe as long as one of the two does.

Otoroshi Gateway runs on a Java 25 release that already offers one of them to backends, `X25519MLKEM768`. Otoroshi 18.2 also offers it to HTTP/3 backends, and adds `SecP256r1MLKEM768` and `SecP384r1MLKEM1024` for the others. Backends that don't support them keep a classical key exchange. Clever Cloud load balancers handle the TLS connections of your callers, so this only concerns the calls from Otoroshi.

This applies to HTTP/2, HTTP/3, and WebSocket backends, and to HTTP/1.1 ones with a TLS configuration. Other HTTPS backends use the default HTTP client, with TLS 1.2. To offer them these key exchanges, turn on **Use Akka Http Client** in the settings of the route. Test the route afterwards: this client refuses some certificate chains, such as those of Google Trust Services.

- [Read where Clever Cloud stands on post-quantum cryptography](https://www.clever.cloud/blog/engineering/2026/12/04/post-quantum-cryptography/)

## Client certificates to backends

HTTP/1.1 backends with a TLS configuration, such as a client certificate (mTLS), can now use the default HTTP client, with a separate connection pool per configuration. Otoroshi then reuses its connections to these backends, instead of opening one per call.

To enable it, set `OTOROSHI_SSL_WS_CLIENT_TLS_IDENTITIES_ENABLED` to `true` on the Java application, then rebuild Otoroshi. The connection and idle timeouts of the route then no longer apply to these calls, but its call timeout still does.

Calls to HTTP/3 backends now use the TLS configuration of the target, including its client certificates.

## Fixes

- Streamed Gemini calls no longer count the same tokens several times in usage, costs, and budgets
- The arguments of MCP prompts are no longer evaluated, which could expose environment variables and secrets

## How to update

You can update through your add-on dashboard in the [Clever Cloud Console](https://console.clever-cloud.com). You can also set `CC_OTOROSHI_VERSION` of the underlying Java application to `v18.2.0_1796411298` and rebuild it, or use [Clever Tools](/doc/tools/cli/operators/):

```bash
clever features enable operators

clever otoroshi version check yourOtoroshiNameOrId
clever otoroshi version update yourOtoroshiNameOrId --target v18.2.0_1796411298
```

New add-ons use this version by default. The `v18.1.0_1795556052` and `v17.17.0_1784304500` versions remain available.

- [Learn more about Otoroshi with LLM on Clever Cloud](/doc/deploy/services/otoroshi/)
- [Read the Events Studio documentation](https://cloud-apim.github.io/otoroshi-event-brokers-extension/docs/features/events-studio)
- [Read the MCP Studio documentation](https://cloud-apim.github.io/otoroshi-llm-extension/docs/mcp-studio)
- [Read the Otoroshi guide to post-quantum TLS](https://maif.github.io/otoroshi/manual/docs/topics/post-quantum-tls/)
