---
type: docs
linkTitle: Client address filter with Caddy
title: Filter requests by client address with Caddy
description: Only let the client addresses you choose reach a Node.js application on Clever Cloud, with Caddy as a custom Request Flow middleware that ignores forged X-Forwarded-For headers
keywords:
- caddy
- client ip
- ip allowlist
- x-forwarded-for
- cc_reverse_proxy_ips
- request flow
- custom middleware
- node.js
---

{{< hextra/hero-subtitle >}}
  Let Caddy choose which clients reach your application, without trusting forged headers.
{{< /hextra/hero-subtitle >}}

The connections your application receives come from the [load balancers](/doc/network/load-balancers/), not from its clients. The load balancer adds the address of the client at the end of the `X-Forwarded-For` header. The addresses before it can come from the client itself, which can forge them: neither the first address nor the number of addresses is reliable.

[Caddy](https://caddyserver.com) is an open-source web server and reverse proxy. This guide runs it in front of a Node.js application, as a [custom middleware](/doc/manage/request-flow/#custom-middleware) of Request Flow. Caddy reads the header from its end, forwards the requests of the clients you allow, and answers `403` to the others.

## Prepare the application

You need [Git](https://git-scm.com/downloads), [Clever Tools](/doc/tools/cli/), a Node.js application [deployed on Clever Cloud](/doc/deploy/applications/nodejs/), and the public addresses of the clients to allow.

In the `clevercloud/` folder of the application, create a `Caddyfile`, the configuration file of Caddy:

```caddyfile {filename="clevercloud/Caddyfile"}
# caddy.sh sets LOAD_BALANCER_IPS, from CC_REVERSE_PROXY_IPS by default
{
    servers {
        # Only these proxies can tell who the client is
        trusted_proxies static {$LOAD_BALANCER_IPS}
        # Read X-Forwarded-For from its end
        trusted_proxies_strict
    }
}

:{$LISTEN_PORT} {
    @blocked {
        not {
            remote_ip {$LOAD_BALANCER_IPS}
            client_ip {$CLIENT_IPS}
        }
        # Let the deployment health check through
        not expression `{http.request.remote.host} == {http.request.local.host}`
    }
    respond @blocked 403

    reverse_proxy 127.0.0.1:{$FORWARD_PORT}
}
```

`remote_ip` checks that the connection comes from a load balancer, and `client_ip` checks the last address of `X-Forwarded-For` that isn't a load balancer. The last condition is for the deployment health check, sent by the instance itself.

In the same folder, create the script that starts Caddy with the addresses of the load balancers:

```sh {filename="clevercloud/caddy.sh"}
#!/bin/sh
# CC_REVERSE_PROXY_IPS separates addresses with commas, Caddy with spaces
: "${LOAD_BALANCER_IPS:=$(echo "$CC_REVERSE_PROXY_IPS" | tr ',' ' ')}"
: "${LOAD_BALANCER_IPS:?no load balancer address}"
export LOAD_BALANCER_IPS LISTEN_PORT="$1" FORWARD_PORT="$2"

exec caddy run --config clevercloud/Caddyfile
```

Clever Cloud lists the load balancers in `CC_REVERSE_PROXY_IPS`. To trust other addresses, set them in `LOAD_BALANCER_IPS`, separated by spaces: the script then uses them instead. Without any address, it stops, and the deployment fails.

## Configure Request Flow

Set the addresses or ranges of the clients to allow, separated by spaces:

```bash
clever env set CLIENT_IPS "198.51.100.0/24 203.0.113.25"
```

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
git commit -m "Filter requests by client address"
clever deploy
```

From a client you allow, a request to the domain of the application, here `www.example.com`, answers as before:

```bash
curl -I https://www.example.com
```

From another client, such as a phone on a mobile network, forge the header with an address you allow:

```bash
curl -I -H "X-Forwarded-For: 203.0.113.25" https://www.example.com
```

Caddy answers `403`: the load balancer adds the real address after the forged one, and Caddy only reads the real one.

## Add a proxy in front of the load balancers

When clients go through a proxy you manage before the load balancers, Caddy sees the address of this proxy as the client. To filter the clients behind it, set its addresses in a `PROXY_IPS` variable, and trust them in the `Caddyfile`:

```caddyfile {filename="clevercloud/Caddyfile"}
trusted_proxies static {$LOAD_BALANCER_IPS} {$PROXY_IPS}
```

> [!WARNING] Only trust a proxy you control
> This proxy must add the address of each client at the end of `X-Forwarded-For`. Otherwise, anyone who goes through it can forge an allowed address. Don't trust the shared outbound address of a network: add it to `CLIENT_IPS` instead.

## Troubleshooting

If a client you allow gets a `403`, check the public address it uses, and that the addresses of your load balancers are in the list Caddy trusts. When the deployment fails, its logs tell which server doesn't listen:

| Message                                             | Cause                                                      |
| --------------------------------------------------- | ---------------------------------------------------------- |
| `Some software are not listening as expected: 9000` | Caddy runs, your application doesn't listen on port `9000` |
| `Your application is not listening on 8080`         | Caddy failed to start: the preceding logs hold the reason  |

## Learn more

{{< cards >}}
  {{< card link="/developers/guides/security/caddy-dedicated-load-balancers" title="Dedicated load balancers with Caddy" subtitle="Reject the requests that don't come from your dedicated load balancers" icon="simple:caddy" >}}
  {{< card link="/developers/doc/network/load-balancers" title="Load balancers" subtitle="Find the address of the client in the request headers" icon="server-stack" >}}
  {{< card link="/developers/doc/manage/request-flow" title="Request Flow" subtitle="Chain middleware in front of your application" icon="traffic-light" >}}
  {{< card link="https://caddyserver.com/docs/caddyfile" title="Caddyfile" subtitle="Directives and matchers in the documentation of Caddy" icon="simple:caddy" >}}
{{< /cards >}}
