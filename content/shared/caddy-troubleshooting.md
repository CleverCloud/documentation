When the deployment fails, its logs tell which server doesn't listen:

| Message                                             | Cause                                                      |
| --------------------------------------------------- | ---------------------------------------------------------- |
| `Some software are not listening as expected: 9000` | Caddy runs, your application doesn't listen on port `9000` |
| `Your application is not listening on 8080`         | Caddy failed to start: the preceding logs hold the reason  |
