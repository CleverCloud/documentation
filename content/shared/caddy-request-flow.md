Then enable the custom middleware. Request Flow replaces `@@LISTEN_PORT@@` and `@@FORWARD_PORT@@` with the ports it allocates:

```bash
clever env set CC_REQUEST_FLOW custom
clever env set CC_REQUEST_FLOW_CUSTOM "sh clevercloud/caddy.sh @@LISTEN_PORT@@ @@FORWARD_PORT@@"
```

If you add other middleware, keep Caddy first, such as `custom,varnish`. Behind another middleware, every connection comes from `127.0.0.1`: Caddy can't check where the requests come from, and answers `403` to all of them.

Caddy takes the public port `8080`, and forwards requests to port `9000`. Your application must listen on the port set in `PORT`:

```bash
clever env set PORT 9000
```
