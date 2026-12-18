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
# caddy.sh sets LOAD_BALANCER_IPS, from CC_REVERSE_PROXY_IPS by default
:{$LISTEN_PORT} {
    @blocked {
        not remote_ip {$LOAD_BALANCER_IPS}
        # Let the deployment health check through
        not expression `{http.request.remote.host} == {http.request.local.host}`
    }
    respond @blocked 403

    reverse_proxy 127.0.0.1:{$FORWARD_PORT} {
        # Keep the headers of the load balancers
        trusted_proxies 0.0.0.0/0
    }
}
```

`remote_ip` reads the address of the connection, not the `X-Forwarded-For` header, which a client can forge. The deployment health check connects from the instance itself, so the second condition lets it through.

In the same folder, create the script that starts Caddy with the addresses of the load balancers:

```sh {filename="clevercloud/caddy.sh"}
#!/bin/sh
# CC_REVERSE_PROXY_IPS separates addresses with commas, Caddy with spaces
: "${LOAD_BALANCER_IPS:=$(echo "$CC_REVERSE_PROXY_IPS" | tr ',' ' ')}"
: "${LOAD_BALANCER_IPS:?no load balancer address}"
export LOAD_BALANCER_IPS LISTEN_PORT="$1" FORWARD_PORT="$2"

exec caddy run --config clevercloud/Caddyfile
```

The script reads the addresses in `LOAD_BALANCER_IPS`. Without this variable, it uses `CC_REVERSE_PROXY_IPS`, where Clever Cloud lists the load balancers. Without any address, it stops, and the deployment fails.

## Configure Request Flow

Set the addresses of your dedicated load balancers, separated by spaces:

```bash
clever env set LOAD_BALANCER_IPS "192.0.2.10 192.0.2.11"
```

You can skip this variable if `CC_REVERSE_PROXY_IPS` only holds your dedicated load balancers. Check its value in your application first: Caddy accepts the requests of every load balancer in this list.

Then enable the custom middleware. Request Flow replaces `@@LISTEN_PORT@@` and `@@FORWARD_PORT@@` with the ports it allocates:

```bash
clever env set CC_REQUEST_FLOW custom
clever env set CC_REQUEST_FLOW_CUSTOM "sh clevercloud/caddy.sh @@LISTEN_PORT@@ @@FORWARD_PORT@@"
```

Caddy takes the public port `8080`, and forwards requests to port `9000`. Your application must listen on the port set in `PORT`:

```bash
clever env set PORT 9000
```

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

Your domain answers as before. The `cleverapps.io` domain, which has its own load balancers, answers `403`. If it doesn't, the list holds other load balancers: set `LOAD_BALANCER_IPS`.

## Troubleshooting

If your own domain answers `403` too, check that it points to your dedicated load balancers, and that the list Caddy uses holds the addresses they connect from. When the deployment fails, its logs tell which server doesn't listen:

| Message                                             | Cause                                                         |
| --------------------------------------------------- | ------------------------------------------------------------- |
| `Some software are not listening as expected: 9000` | Caddy runs, your application doesn't listen on port `9000`    |
| `Your application is not listening on 8080`         | Caddy failed to start: the preceding logs hold the reason     |

## Learn more

{{< cards >}}
  {{< card link="/developers/doc/manage/request-flow" title="Request Flow" subtitle="Chain middleware in front of your application" icon="traffic-light" >}}
  {{< card link="/developers/doc/network/load-balancers" title="Load balancers" subtitle="Find the address of the client, and request dedicated load balancers" icon="server-stack" >}}
  {{< card link="/developers/doc/deploy/applications/nodejs" title="Node.js applications" subtitle="Configure the runtime of this guide" icon="simple:nodedotjs" >}}
  {{< card link="https://caddyserver.com/docs/caddyfile" title="Caddyfile" subtitle="Directives and matchers in the documentation of Caddy" icon="simple:caddy" >}}
{{< /cards >}}
