---
type: docs
linkTitle: Add-ons, Backups
title: Add-ons, Backups
description: Create and manage Clever Cloud add-on services using Clever Tools CLI with automated provisioning and configuration commands
keywords:
- addons
- backups
- databases
- cli
- management
- provisioning
aliases:
- /doc/manage/cli/addons
- /doc/cli/addons
---

Add-ons on Clever Cloud are databases, storage services, tools or third party services you can enable through `clever addon providers`. For each of the following commands, you can target a specific user/organisation:

```text
[--org, -o, --owner]                Organisation ID (or name, if unambiguous)
```

`clever addon env` and `clever database backups` resolve the organisation of the add-on automatically, their `--org` option is deprecated.

## list

To list provisioned add-ons, use:

```console
clever addon
clever addon list
clever addon list --format json
```

With the experimental `tags` feature, add `--tag` to only list the add-ons with this tag, and repeat it to require several tags:

```console
clever features enable tags
clever addon list --tag env:staging
```

## providers

To use add-ons, you need to identify the corresponding provider. To get information about them (plans, regions, versions), use:

```console
clever addon providers
clever addon providers show PROVIDER_NAME
```

Providers, regions and plans can depend on the organisation. Add `--org` to only list what a given organisation can use:

```console
clever addon providers --org ORG_ID_OR_NAME
clever addon providers show PROVIDER_NAME --org ORG_ID_OR_NAME
```

## create | rename | delete

To create an add-on, select a provider and choose a name:

```console
clever addon create PROVIDER ADDON_NAME
```

When you set `--org`, Clever Tools checks that the requested region is available for this organisation before creating the add-on.

You can set `plan`, `region`, `version`, `option`, `tag` and directly `link` an add-on to an application through these parameters:

```text
[--link, -l] ALIAS                  Link the created add-on to the app with the specified alias
[--yes, -y]                         Skip confirmation even if the add-on is not free (default: false)
[--plan, -p] PLAN                   Add-on plan, depends on the provider
[--region, -r] REGION               Region to provision the add-on in, depends on the provider (default: par)
[--addon-version] ADDON-VERSION     The version to use for the add-on
[--option] OPTION                   Option to enable for the add-on. Multiple --option argument can be passed to enable multiple options
[--format, -F] FORMAT               Output format (human, json) (default: human)
[--tag] TAG                         Tag to set, repeat --tag to set several tags (requires the tags feature)
```

> [!NOTE]
> If no plan is set, we use the cheapest by default

With the `tags` feature, `--tag` sets the tags of the new add-on. Change those of an existing add-on with [`clever tags`](/doc/tools/cli/applications/#tags):

```console
clever addon create postgresql-addon my-database --tag env:staging
clever tags add addon_xxx team:web
```

To rename an add-on, use:

```console
clever addon rename ADDON_ID_OR_NAME ADDON_NEW_NAME
```

To delete an add-on, use:

```console
clever addon delete ADDON_ID_OR_NAME
clever addon delete ADDON_ID_OR_NAME --yes
```

## env

Each add-on comes with environment variables. To get them, use:

```console
clever addon env ADDON_ID
clever addon env ADDON_ID --format json
```

> [!NOTE]
> Available formats are: `human` (default), `json` and `shell`

For some add-ons, an interface URL, default credentials or other instructions can be displayed after creation.

If you're testing [Materia KV](/doc/deploy/databases/materia-kv/), our next generation of serverless distributed database, synchronously-replicated, compatible with Redis® protocol, you can create an add-on and immediately use it:

```console
clever addon create kv ADDON_NAME
source <(clever addon env ADDON_ID --format shell)
redis-cli -h $KV_HOST -p $KV_PORT --tls
```

> [!TIP]
> If you use the Fish shell, you can use the following command to set the environment variables:
>
> ```console
> clever addon env ADDON_ID --format shell | source
> ```

## config-provider

Configuration Providers are add-ons that store environment variables you can share across multiple applications through [service dependencies](/doc/tools/cli/service-dependencies/). They have their own dedicated commands:

```console
clever config-provider list
clever config-provider list --format json
```

To get, set or remove environment variables of a Configuration Provider, use:

```console
clever config-provider get CONFIG_PROVIDER_ID_OR_NAME
clever config-provider get CONFIG_PROVIDER_ID_OR_NAME --format shell
clever config-provider set CONFIG_PROVIDER_ID_OR_NAME VARIABLE_NAME VARIABLE_VALUE
clever config-provider rm CONFIG_PROVIDER_ID_OR_NAME VARIABLE_NAME
```

You can import environment variables from `stdin` (this replaces all existing variables):

```console
clever config-provider import CONFIG_PROVIDER_ID_OR_NAME < .env
clever config-provider import CONFIG_PROVIDER_ID_OR_NAME --format json < config.json
```

To open the Configuration Provider in Clever Cloud Console, use:

```console
clever config-provider open CONFIG_PROVIDER_ID_OR_NAME
```

> [!TIP]
> You can target a Configuration Provider by its add-on ID, real ID (`config_xxx`) or name.

## database backups

Databases are backup every day, with last 7 days of backups available to download. You can list them, available formats are: `human` (default) or `json`:

```console
clever database backups DATABASE_ID
clever database backups DATABASE_ID --format json
```

To download one of them, use:

```console
clever database backups download DATABASE_ID BACKUP_ID
clever database backups download DATABASE_ID BACKUP_ID --output OUTPUT_FILE
```

This command is still under development and will evolve over time. To get information about backups and download them, you can use our API and `clever curl`. For example:

```console
clever curl -X GET https://api.clever-cloud.com/v2/backups/<USER_ORG_ID>/<DATABASE_ID>
```

This will list available backups for the database, with creation and delete time. The answer will also contain a direct HTTPS `download_url`.
