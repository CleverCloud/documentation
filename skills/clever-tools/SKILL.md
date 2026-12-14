---
name: clever-tools
description: Deploy and operate applications and add-ons on Clever Cloud, a European cloud service provider (CSP), with its CLI. Use for a first deployment, a deployment that fails, logs, environment variables, domains, databases and other add-ons, scaling, or SSH access. For a first deployment, or to adapt the code of an application, also use the clever-cloud skill.
license: Apache-2.0
metadata:
  author: CleverCloud
---

# Clever Tools

Clever Tools is the official CLI for Clever Cloud, a European cloud service provider (CSP). It lets you deploy applications, manage add-ons such as databases and storage, configure environment variables and domains, and monitor your services.

Use this skill when the user wants to deploy code to Clever Cloud, manage their hosted applications, or interact with Clever Cloud services.

Use the latest version of Clever Tools, older ones have bugs fixed since. Compare `clever version` with the latest release (for example `npm view clever-tools version`) and offer to update it with the package manager it was installed with, see [How to update Clever Tools](https://www.clever.cloud/developers/doc/tools/cli/install/update/index.html.md). The update notice is not shown when the output is not a terminal, as in most agent shells.

This skill shows the most common commands only. Before using a command, run it with `--help` (for example `clever env set --help`) to get its arguments and options. Add `--format json` to get them as JSON, with their type, their default value, and their accepted values when known.

## Quick Start

```bash
# Check whether you are already logged in, and with which account
clever profile

# List the configured profiles, switch to another one
# (never switch profiles without the user's explicit agreement)
clever profile list
clever profile switch --alias <alias>

# Login to Clever Cloud (opens a browser: from an agent, ask the user to run it)
clever login

# For CI/CD, use token-based authentication
export CLEVER_TOKEN="your-token"
export CLEVER_SECRET="your-secret"

# Link an existing application to current directory
clever link <app-id>

# Or create a new application (see the types below)
clever create --type node myapp

# Deploy current directory
clever deploy
```

The type depends on the files of the project. Ask the user when several types fit:

| Files of the project                                    | Type                           |
| ------------------------------------------------------- | ------------------------------ |
| `package.json` with a server to start                   | `node`                         |
| `package.json` that only builds static files, HTML site | `static`                       |
| `requirements.txt`, `uv.lock`                           | `python`                       |
| `composer.json`, PHP files                              | `php`, or `frankenphp`         |
| `pom.xml`, `build.gradle`, `build.sbt`                  | `maven`, `gradle`, `sbt`       |
| `Gemfile`, `go.mod`, `Cargo.toml`, `mix.exs`            | `ruby`, `go`, `rust`, `elixir` |
| `*.csproj`, `*.fsproj`                                  | `dotnet`                       |
| `Dockerfile`, and no type above fits                    | `docker`                       |
| `mise.toml` or `Makefile`, in another language          | `linux`                        |

Most types need a few variables before the first deployment, such as `CC_WEBROOT` or `CC_PYTHON_MODULE`: read the page of the runtime from the [list of runtimes](https://www.clever.cloud/developers/doc/deploy/applications/index.html.md).

## Essential Commands

### Deployment

```bash
# Deploy the last commit of the current branch (git push, uncommitted changes are not sent),
# then wait for the end of the deployment (same for `clever restart`)
clever deploy

# Deploy a specific branch
clever deploy --branch main

# Redeploy when this commit is already pushed (fails by default)
clever deploy --same-commit-policy restart

# Redeploy a specific commit already pushed (`clever deploy` has no `--commit` option)
clever restart --commit <commit-id>

# Restart application
clever restart

# Restart application without using the build cache (same as `clever restart --without-cache`)
clever rebuild

# Stop application (scales to 0)
clever stop

# Check deployment status
clever status

# View deployment history
clever activity
clever activity --follow  # Live updates
```

### Logs

```bash
# Stream live logs (keeps running until interrupted)
clever logs

# View logs from last hour, then exit
clever logs --since 1h --until now

# View logs before a specific time
clever logs --before 2024-01-15T10:00:00

# Filter by deployment
clever logs --deployment-id <id>

# Access logs (HTTP requests)
clever accesslogs  # Live, until interrupted
clever accesslogs --since 1h --until now
```

### Environment Variables

```bash
# List all environment variables
clever env

# Set a variable
clever env set MY_VAR "my value"

# Set several variables: one `clever env set` per variable
clever env set VAR1 "value1"
clever env set VAR2 "value2"

# Remove a variable
clever env rm MY_VAR

# Replace all the application's variables with a .env file (read from STDIN):
# variables missing from the file are deleted, add-on variables are kept
clever env import < .env

# Changes apply on the next deployment
clever restart

# A restart can reuse the build cache: rebuild when the build reads the changed
# variable (build command, variables embedded in front-end assets…)
clever rebuild    # same as clever restart --without-cache

# Save the variables to a .env file, for example to run a development application locally.
# It holds the credentials of the linked add-ons: keep it out of Git, and never run tests or
# migrations with the one of a production application. Don't import it back: the add-on
# variables would become fixed values of the application
clever env > .env
```

### Domains

```bash
# List domains
clever domain

# Add a custom domain
clever domain add myapp.example.com

# Remove a domain
clever domain rm myapp.example.com

# Favourite domain (the one `clever open` and the Console use)
clever domain favourite set myapp.example.com
```

### Add-ons (Databases, Storage, etc.)

```bash
# List your add-ons
clever addon

# List available add-on providers
clever addon providers

# Create a PostgreSQL database and link it to the application with the alias `myapp`,
# which gets its credentials at its next start
clever addon create postgresql-addon mydb --plan dev --link myapp
clever restart --alias myapp

# Create Redis
clever addon create redis-addon myredis --plan s_mono

# Create S3-compatible storage (Cellar): it has no bucket yet, create one with an S3 client
clever addon create cellar-addon mystorage

# Delete an add-on
clever addon delete <addon-id>

# Get add-on environment variables
clever addon env <addon-id>
```

### Service Dependencies

Linking an add-on gives its variables to the current application. Linking an application only gives those it exposes with `clever published-config`. Both apply from the next start.

```bash
# List the linked add-ons and applications
clever service

# Link add-on to application
clever service link-addon <addon-id>

# Unlink add-on
clever service unlink-addon <addon-id>

# Apply the change
clever restart
```

### Scaling

```bash
# View current scaling
clever status

# Set instance size (flavor)
clever scale --flavor M

# Set number of instances
clever scale --instances 2

# Autoscaling
clever scale --min-instances 1 --max-instances 4
```

### SSH Access

```bash
# SSH into running instance
clever ssh

# Run a command (`--instance any` avoids a question when several instances run)
clever ssh --instance any --command "ls -la"

# Run a command from the application folder ($APP_HOME), not available for Docker applications
clever ssh --instance any --app-home --command "mise run db:migrate"
```

### Applications Management

```bash
# List all applications in organization
clever applications list

# List linked applications in current directory
clever applications

# Create new application
clever create --type <type> <name>
# Types: see the table in Quick Start

# Delete application
clever delete
```

### Organisations and Members

```bash
# List your organisations (personal space included) with your role, get the details of one
clever orgs list
clever orgs get <org-id|org-name> --format json

# Update the details of an organisation: only the given options change, "" clears a billing field.
clever orgs update <org-id|org-name> --billing-email billing@example.com --country FR

# List the members, or only those without two-factor authentication
clever members list <org-id|org-name>
clever members list <org-id|org-name> --without-2fa

# Invite someone (role: admin, manager, developer, accounting)
clever members invite <org-id|org-name> <email> --role developer

# Change the role of a member, remove a member (yourself to leave the organisation)
clever members update <org-id|org-name> <member-id|email> --role manager
clever members remove <org-id|org-name> <member-id|email>
```

## Using from an Agent or a Script

Some commands open a browser, ask for a confirmation or print secrets. From an agent or a script:

- **Confirmations**: add `--yes` to `clever addon delete`, `clever delete` and `clever members remove`, once the user has agreed. When the `AI_AGENT` environment variable is set, a command that asks a question fails. Its error usually names the option to use, if there is one: use it with what the user gave or approved. `clever create`, `clever addon create` and `clever scale` ask for nothing, even when they cost money: get the agreement of the user on the plan or size first.
- **Secrets**: `clever env`, `clever addon env`, `clever addon create --format json`, `clever profile` and `clever profile list` can print secrets (passwords, API keys, an OAuth consumer secret set with `clever login --oauth-consumer-secret`). Run them only when needed, and never copy their output into an issue, a pull request or a commit.
- **Check the result**: `clever open` and `clever console` open a browser, on the application and on its Console page, or print the URL when `AI_AGENT` is set. To check an application, get its URL with `clever domain`, then query it, for example with `curl -i https://<domain>/`.
- **Experimental commands**: some commands, such as `clever k8s`, `clever ng`, `clever tags` or the operators (`clever keycloak`, `clever otoroshi`…), are unknown to the CLI until you enable their feature, and so are some options, such as `--tag`. The [full reference](https://www.clever.cloud/developers/doc/cli-reference/index.html.md) gives the feature of each one. `clever features list` shows the enabled features. `clever features enable <feature>` enables one in the Clever Tools configuration of this machine, for every profile, terminal and session: tell the user before doing it. Clever Tools 5.7 and later name the feature a command or an option needs. Older versions print the help of the closest known command, or fail with `Unknown option`.

## Runtime Contract and Troubleshooting

- If the application starts its own HTTP server, it must listen on `0.0.0.0`, not on `localhost`, and on port `8080`, given by the `PORT` environment variable. Behind a [Request Flow](https://www.clever.cloud/developers/doc/manage/request-flow/index.html.md) middleware (Varnish, Redirection.io…), it must listen on `9000` instead: set `PORT=9000`. A Python application without uv also needs `PORT=9000` when `CC_RUN_COMMAND` starts its server. Runtimes that run the web server for you (PHP, static, Java WAR…) handle this, and Docker containers listen on `8080`, or on `CC_DOCKER_EXPOSED_HTTP_PORT`: then set `PORT` to the same value.
- Linked add-ons inject their own variables, such as `POSTGRESQL_ADDON_URI`, `MYSQL_ADDON_URI` or `REDIS_URL`: check them with `clever env`. If the code expects another name, don't copy the value into a new variable, it would not follow changes on the add-on side. Read the add-on variable when the application starts, in the code or the start command (in Node.js, for example, `process.env.DATABASE_URL || process.env.POSTGRESQL_ADDON_URI`). If Mise launches the application, through a Mise task, `mise exec --` in `CC_RUN_COMMAND`, or a tool called through its shim on `PATH` (such as `node` installed through `[tools]`), the `[env]` section of a `mise.toml` file can map it: `DATABASE_URL = "{{ env.POSTGRESQL_ADDON_URI }}"` (see [Mise](https://www.clever.cloud/developers/doc/manage/mise/index.html.md)).

When a deployment fails, `clever activity` shows it, and `clever logs --deployment-id <id> --until now` gives its logs. Look for the error above `Deploy failed in … Please review the lines above to find out why`. A health check error is a symptom: the cause is in the lines above it. Common cases, to confirm before changing anything:

| What the logs show                                                                           | Possible cause                                                                                                                         | Check, then fix                                                                                                   |
| -------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `your application is not listening on 8080`, with `Killed` above and no stack trace          | The instance ran out of memory                                                                                                         | Memory used at startup, then `clever scale --flavor <bigger>` if needed                                           |
| `your application is not listening on 8080`, the application says it listens on another port | Wrong port                                                                                                                             | Listen on `PORT` (see above)                                                                                      |
| `your application is not listening on 8080`, with a stack trace above                        | Crash at startup, such as a missing environment variable                                                                               | `clever env`, then `clever env set <NAME> <value>` and `clever restart`                                           |
| `your application is listening on localhost instead of publicly`                             | Wrong host                                                                                                                             | Listen on `0.0.0.0`                                                                                               |
| `Some software are not listening as expected: your application not listening on 9000`        | Request Flow middleware, or Python without uv: the application crashed or isn't listening on `9000`                                    | Startup logs and expected port; for a server the application starts itself, set `PORT=9000` if needed (see above) |
| `Response from GET / is 500` or `Failed to connect to …`, then `Error while checking /`      | The HTTP health check cannot connect or gets an error: 500 or more on `/`, anything but a `2xx` on the paths of `CC_HEALTH_CHECK_PATH` | The stack trace in the logs, and the response of the path                                                         |

If the logs are not enough, set `CC_TROUBLESHOOT` to `true` and redeploy: after a failure, the instance stays up so you can inspect it with `clever ssh`, unless the logs say the failure came too early for it. Some runtimes also print more build details. Remove the variable once done.

## Common Global Options

These options work with most commands:

```bash
--app <app-id|name>      # Target specific app (when multiple linked)
--alias <alias>          # Use app alias (from clever link --alias)
--org <org-id|name>      # Target specific organization
-F, --format <format>    # Output format: human, json, json-stream, shell
-y, --yes                # Skip confirmation prompts
```

JSON output is useful for scripting:

```bash
clever env --format json | jq -r '.env[] | select(.name == "MY_VAR").value'
clever applications list --format json
```

## Full Reference

For complete documentation of all commands, options, available runtimes, add-on providers, and deployment zones, see the [Clever Tools reference](https://www.clever.cloud/developers/doc/cli-reference/index.html.md). It is a long page: fetch it only when `--help` is not enough.
