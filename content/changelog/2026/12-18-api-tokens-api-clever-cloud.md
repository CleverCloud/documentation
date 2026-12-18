---
title: API tokens work on api.clever-cloud.com
date: 2026-12-18
description: API tokens authenticate requests on api.clever-cloud.com without the API Bridge, now deprecated, thanks to Axo, the rewrite of Clever Cloud in Rust
tags:
  - api
  - tokens
authors:
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

API tokens now authenticate your requests on `https://api.clever-cloud.com`, as OAuth 1 tokens already do. You no longer need the API Bridge, `https://api-bridge.clever-cloud.com`, to request the API with a token: use the same paths on `api.clever-cloud.com`.

```bash
curl https://api.clever-cloud.com/v2/self -H "Authorization: Bearer [API_TOKEN]"
```

Your tokens don't change, and the API Bridge keeps working, but it's deprecated: point your integrations to `api.clever-cloud.com`.

## Behind the scenes, Axo

[Axo](https://www.clever.cloud/blog/company/2026/12/04/whats-new-on-clever-cloud-2026/) is what makes this new feature possible. Through this project, we rewrote Clever Cloud in Rust and gathered our historical APIs in a single service. Nothing changed on your side: same endpoints, same requests, and same responses.

Axo also prepares the ground for the new APIs we'll deploy throughout the coming year.

- [Browse the API reference](/api/swagger/)
- [Learn more about API tokens](/api/#api-tokens)
- [Learn how the Clever Cloud API will evolve](/changelog/2026/12-18-api-evolution/)
- [Read what's new on Clever Cloud in 2026](https://www.clever.cloud/blog/company/2026/12/04/whats-new-on-clever-cloud-2026/)
