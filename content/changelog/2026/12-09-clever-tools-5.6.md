---
title: "Clever Tools 5.6: tags of resources and members, Elasticsearch clusters"
date: 2026-12-09
description: Clever Tools 5.6 manages the tags of your resources and organisation members, filters your resources by tag, and manages Elasticsearch clusters in private access
tags:
  - clever-tools
  - cli
authors:
  - name: Hubert Sablonnière
    link: https://github.com/hsablonniere
    image: https://github.com/hsablonniere.png?size=40
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

[Clever Tools 5.6.0](https://github.com/CleverCloud/clever-tools/releases/tag/5.6.0) is available. It manages the tags of your applications, add-ons, Kubernetes clusters, Network Groups, and organisation members, and filters your resources by tag. It also manages Elasticsearch clusters. Both features are experimental: enable them first.

## Manage tags

`clever tags` lists, adds, and removes the tags of a resource. It detects its type from the ID: an application, an add-on, a Kubernetes cluster, or a Network Group, whose tags it only lists. Give an add-on by its ID or its real ID:

```bash
clever features enable tags
clever tags list app_xxx
clever tags add app_xxx env:prod
clever tags remove postgresql_xxx env:staging
clever tags remove-all addon_xxx --yes
```

Adding a tag an application or an add-on already has, or removing one it doesn't have, succeeds, so these commands suit CI/CD pipelines. `remove-all` asks for confirmation, which `--yes` skips, and requires `--yes` without a terminal.

On an SFTP application, `add`, `remove`, and `remove-all` also change the tags of its FS Bucket add-on.

## Create and filter resources by tag

`clever create` and `clever addon create` set the tags of the new resource with `--tag`, as `clever k8s create` and `clever ng create` do. `clever applications list`, `clever addon list`, `clever k8s list`, and `clever ng` filter their output with `--tag`, in both output formats. Repeat it to set several tags or, in a list, to keep the resources that carry all of them:

```bash
clever create --type node my-application --tag env:staging --tag team:web
clever addon create postgresql-addon my-database --plan xs_sml --tag env:staging
clever applications list --tag env:staging --tag team:web
clever addon list --tag env:staging --format json
```

## Tags of organisation members

`clever members tags` manages the tags of organisation members, which [restrict what a Manager or a Developer sees](/changelog/2026/12-09-tags-members-console/), and only an Admin can change them. `clever members list` shows them, in a `TAGS` column or a `tags` JSON field, and filters on them with `--tag`:

```bash
clever members tags add my-organisation giulia.rossi@example.com env:staging
clever members tags list my-organisation giulia.rossi@example.com
clever members list my-organisation --tag env:staging
clever members tags remove-all my-organisation giulia.rossi@example.com --yes
```

## Changes to Kubernetes and Network Groups commands

`clever k8s create --tag` no longer splits its value on commas: `--tag env:prod,team:platform` now sets a single tag, so repeat `--tag` instead. Change the tags of a cluster with `clever tags add` and `clever tags remove`, which replace `clever k8s update --tag`. `clever ng create` replaces `--tags`, a comma-separated list, with a repeatable `--tag`:

```bash
clever k8s create my-cluster --tag env:prod --tag team:platform
clever ng create my-network-group --tag env:prod --tag team:platform
clever tags remove kubernetes_xxx env:prod
clever tags add kubernetes_xxx env:staging
```

## Elasticsearch clusters

`clever es` creates, lists, shows, and deletes Elasticsearch clusters, a product in private access that differs from the Elasticsearch add-on. A cluster has at least three nodes of the same plan, and no public address. It joins a Network Group, created with it unless you give one with `--network-group`, and listens on port `8081`. Reading its credentials requires the Admin role:

```bash
clever features enable es
clever es create my-es-cluster --plan M --es-version 9 --org my-organisation --watch
clever es get my-es-cluster --org my-organisation --with-credentials
```

## Other changes

`clever activity --follow` no longer crashes when a new event arrives. Clever Tools now encodes the values it puts in request paths, such as a tag or a drain ID. A `#`, a `?`, or a `/` in them no longer changes the resource a command targets.

## How to upgrade

To upgrade Clever Tools, follow the [update guide](/doc/tools/cli/install/update/) for the installation method you use. For example with `npm`:

```bash
npm install -g clever-tools
clever version
```

- [Learn more about Kubernetes in Clever Tools](/doc/tools/cli/kubernetes/)
- [Learn more about the tags commands](/doc/cli-reference/#tags)
