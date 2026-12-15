---
type: docs
linkTitle: Caddy as IP Filter
title: Caddy as IP Filter
description: Verify that traffic reaching your application comes from your dedicated load balancers or your VPN with Caddy as a custom Request Flow middleware
keywords:
- caddy
- dedicated load balancers
- vpn
- ip filter
- x-forwarded-for
- request flow
- custom middleware
---

## Overview

[Caddy](https://caddyserver.com) is an open-source web server and reverse proxy. [Request Flow](/doc/manage/request-flow/) runs it in front of your application as a [custom middleware](/doc/manage/request-flow/#custom-middleware). It checks where requests come from, with no change to your business code.

This suits an application behind [dedicated load balancers](/doc/network/load-balancers/#dedicated-load-balancers), for instance when your users connect through a [VPN](/doc/network/vpn/). Caddy forwards the requests that come from your load balancers, and answers `403` to the others. It can also check the address of the client.

## Enable Caddy for your application

Create a `Caddyfile` in the `clevercloud/` folder at the root of your application:

```caddyfile {filename="clevercloud/Caddyfile"}
:{$LISTEN_PORT} {
    @blocked {
        not remote_ip {$MY_ALLOWED_IPS}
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

Then set the addresses of your load balancers, separated by spaces, and the command that starts Caddy:

```bash
MY_ALLOWED_IPS="192.0.2.10 192.0.2.11"
CC_REQUEST_FLOW="custom"
CC_REQUEST_FLOW_CUSTOM="env LISTEN_PORT=@@LISTEN_PORT@@ FORWARD_PORT=@@FORWARD_PORT@@ caddy run --config clevercloud/Caddyfile"
```

> [!NOTE] Arbitrary variable names
> `MY_ALLOWED_IPS`, and `MY_CLIENT_IPS` below, aren't Clever Cloud variables. Choose your own names, and use the same ones in the `Caddyfile`.

Ask [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice) for the addresses your load balancers use to connect to your applications. With a VPN, they're still the addresses of the load balancers, not those of your data center.

## Filter by client address

To also choose which clients reach your application, such as those of your VPN, use this `Caddyfile` instead:

```caddyfile {filename="clevercloud/Caddyfile"}
{
    servers {
        trusted_proxies static {$MY_ALLOWED_IPS}
        # Read X-Forwarded-For from its end
        trusted_proxies_strict
    }
}

:{$LISTEN_PORT} {
    @blocked {
        not {
            remote_ip {$MY_ALLOWED_IPS}
            client_ip {$MY_CLIENT_IPS}
        }
        # Let the deployment health check through
        not expression `{http.request.remote.host} == {http.request.local.host}`
    }
    respond @blocked 403

    reverse_proxy 127.0.0.1:{$FORWARD_PORT}
}
```

Set the addresses or ranges of your clients, as your load balancers see them:

```bash
MY_CLIENT_IPS="198.51.100.0/24"
```

The load balancer adds the address of the client at the end of `X-Forwarded-For`. The addresses before it can come from the client itself, which can forge them. With `trusted_proxies_strict`, Caddy reads the list from its end and ignores them.

## Listen on the right port

Caddy takes the public port `8080` and forwards to your application on port `9000`. When your application manages its own HTTP server, it has to follow:

```bash
PORT="9000"
```

Have it listen on `127.0.0.1` rather than `0.0.0.0`, so that it only receives the requests Caddy forwards.

## Troubleshooting

| Symptom                                             | Cause                                                                  |
| --------------------------------------------------- | ---------------------------------------------------------------------- |
| `403` on the `cleverapps.io` domain                 | Expected: this domain has its own load balancers                       |
| `403` on your domain                                | The address of the load balancer, or of the client, isn't in your list |
| `Your application is not listening on 8080`         | Caddy failed to start, the preceding message holds the reason          |
| `Some software are not listening as expected: 9000` | Caddy runs, your application doesn't listen on port `9000`             |

- [Learn more about Request Flow](/doc/manage/request-flow/)
- [Learn more about the address of the client](/doc/network/load-balancers/#get-the-address-of-the-client)
- [Learn more about the Caddyfile](https://caddyserver.com/docs/caddyfile)
