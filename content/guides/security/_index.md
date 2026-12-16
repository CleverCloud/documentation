---
type: docs
linkTitle: Networking and Security
title: Networking and Security
description: Connect your applications on Clever Cloud through private networks, and protect them behind an API gateway with API keys and quotas
keywords:
- networking
- security
- api gateway
- otoroshi
- network groups
- private application
---

These guides connect your applications through private networks, and protect them: they keep them out of public reach, and control the requests that get to them. For the security features of the platform, such as TLS or encryption at rest, see [Security & Compliance](/doc/security/). To link your applications, add-ons, and machines in a private network, see [Network Groups](/doc/network/network-groups/).

{{< cards >}}
  {{< card link="/developers/guides/security/caddy-client-addresses" title="Client address filter with Caddy" subtitle="Choose which clients reach your application, despite forged headers" icon="simple:caddy" >}}
  {{< card link="/developers/guides/security/caddy-dedicated-load-balancers" title="Dedicated load balancers with Caddy" subtitle="Reject the requests that don't come from your dedicated load balancers" icon="simple:caddy" >}}
  {{< card link="/developers/guides/security/otoroshi-private-api" title="Private API with Otoroshi" subtitle="Keep an API private behind an API key, a quota, and a ban of abusive clients" icon="shield-check" >}}
{{< /cards >}}
