---
type: docs
linkTitle: Dedicated load balancers with Caddy
title: Only accept requests from your dedicated load balancers with Caddy
description: Reject the requests that don't come from your dedicated load balancers on Clever Cloud, with Caddy as a custom Request Flow middleware in front of a Node.js application
keywords:
- caddy
- dedicated load balancers
- allowlist
- ip addresses
- request flow
- custom middleware
- node.js
---

{{< hextra/hero-subtitle >}}
  Let Caddy reject the requests that don't go through your dedicated load balancers.
{{< /hextra/hero-subtitle >}}

With [dedicated load balancers](/doc/network/load-balancers/#dedicated-load-balancers), the requests to your domain don't share their entry point with other customers. Your application also stays reachable through other load balancers, such as those of its `cleverapps.io` domain.

[Caddy](https://caddyserver.com) is an open-source web server and reverse proxy. This guide runs it in front of a Node.js application, as a [custom middleware](/doc/manage/request-flow/#custom-middleware) of Request Flow. Caddy checks the address each connection comes from, forwards the requests of your dedicated load balancers, and answers `403` to the others. The code of the application doesn't change.

## Prepare the application

You need [Git](https://git-scm.com/downloads), [Clever Tools](/doc/tools/cli/), a Node.js application [deployed on Clever Cloud](/doc/deploy/applications/nodejs/), and a domain that points to your dedicated load balancers. Ask [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice) for the addresses these load balancers use to connect to your applications.

In the `clevercloud/` folder of the application, create a `Caddyfile`, the configuration file of Caddy:

```caddyfile {filename="clevercloud/Caddyfile"}
# LOAD_BALANCER_IPS holds the addresses of your dedicated load balancers
:{$LISTEN_PORT} {
    @blocked {
        not remote_ip {$LOAD_BALANCER_IPS}
        # Let the deployment health check through, but not another middleware
        not expression `{http.request.remote.host} == {http.request.local.host} && {http.request.remote.host} != "127.0.0.1"`
    }
    respond @blocked 403

    reverse_proxy 127.0.0.1:{$FORWARD_PORT} {
        # Keep the headers of the load balancers
        trusted_proxies {$LOAD_BALANCER_IPS}
    }
}
```

`remote_ip` reads the address of the connection, not the `X-Forwarded-For` header, which a client can forge. The second condition lets the deployment health check through: the instance sends it from its own address, not from `127.0.0.1`.

Caddy adds the address of the load balancer at the end of `X-Forwarded-For`. To read the address of the client, [skip the proxies you trust](/doc/network/load-balancers/#get-the-address-of-the-client).

In the same folder, create the script that starts Caddy with the ports of Request Flow:

```sh {filename="clevercloud/caddy.sh"}
#!/bin/sh
# Don't start without the addresses of the load balancers
: "${LOAD_BALANCER_IPS:?no load balancer address}"
export LISTEN_PORT="$1" FORWARD_PORT="$2"

exec caddy run --config clevercloud/Caddyfile
```

Without the addresses of your load balancers in `LOAD_BALANCER_IPS`, the script stops, and the deployment fails.

## Configure Request Flow

Set the addresses of your dedicated load balancers, separated by spaces:

```bash
clever env set LOAD_BALANCER_IPS "192.0.2.10 192.0.2.11"
```

Don't copy the value of `CC_REVERSE_PROXY_IPS`: this list can hold shared load balancers, such as those of the `cleverapps.io` domains, and Caddy would accept their requests.

{{% include "shared/caddy-request-flow" %}}

## Deploy and test

Commit both files, then deploy the application:

```bash
git add clevercloud/Caddyfile clevercloud/caddy.sh
git commit -m "Only accept requests from the dedicated load balancers"
clever deploy
```

Send a request to your own domain, here `www.example.com`, then to the `cleverapps.io` domain of the application:

```bash
curl -I https://www.example.com
curl -I https://app-xxx.cleverapps.io
```

Your domain answers as before. The `cleverapps.io` domain, which has its own load balancers, answers `403`. If it doesn't, check that `LOAD_BALANCER_IPS` only holds your dedicated load balancers.

## Troubleshooting

If your own domain answers `403` too, check its DNS records, and the addresses of your load balancers in `LOAD_BALANCER_IPS`.

{{% include "shared/caddy-troubleshooting" %}}

## Learn more

{{< cards >}}
  {{< card link="/developers/guides/security/caddy-client-addresses" title="Client address filter with Caddy" subtitle="Choose which clients reach your application, despite forged headers" icon="simple:caddy" >}}
  {{< card link="/developers/doc/manage/request-flow" title="Request Flow" subtitle="Chain middleware in front of your application" icon="traffic-light" >}}
  {{< card link="/developers/doc/network/load-balancers" title="Load balancers" subtitle="Find the address of the client, and request dedicated load balancers" icon="server-stack" >}}
  {{< card link="/developers/doc/deploy/applications/nodejs" title="Node.js applications" subtitle="Configure the runtime of this guide" icon="simple:nodedotjs" >}}
  {{< card link="https://caddyserver.com/docs/caddyfile" title="Caddyfile" subtitle="Directives and matchers in the documentation of Caddy" icon="simple:caddy" >}}
{{< /cards >}}
