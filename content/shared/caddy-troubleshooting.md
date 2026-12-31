When the deployment fails, its logs tell which server doesn't listen:

| Message                                                                               | Cause                                                      |
| ------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `Request Flow middleware 'custom' is not listening on 8080`                           | Caddy failed to start: the preceding logs hold the reason  |
| `Some software are not listening as expected: your application not listening on 9000` | Caddy runs, your application doesn't listen on port `9000` |
