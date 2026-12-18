---
title: "Clever Tools 5.8: Karpenter on Kubernetes clusters, Materia TS tokens"
date: 2026-12-18
description: Clever Tools 5.8 enables node auto-provisioning with Karpenter on Kubernetes clusters, upgrades and recovers them, and manages Materia TS add-ons in private access
tags:
  - clever-tools
  - cli
authors:
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

[Clever Tools 5.8.0](https://github.com/CleverCloud/clever-tools/releases/tag/5.8.0) is available. It enables node auto-provisioning on Kubernetes clusters, upgrades their workers, and recovers failed ones. It also manages the quotas, tokens, and statistics of Materia TS add-ons, in private access. Both features are experimental: enable them first.

## Node auto-provisioning

Node auto-provisioning installs [Karpenter](https://karpenter.sh/) in a Kubernetes cluster, which adds and removes worker nodes as your workloads need them. It starts with a default NodePool, `clever-general-purpose`. Enable it when you create a cluster, or later on an existing one:

```bash
clever features enable k8s
clever k8s create my-cluster --node-autoprovisioning
clever k8s update my-other-cluster --enable-node-autoprovisioning
```

Node auto-provisioning replaces the cluster autoscaler: `--autoscaling`, `--disable-autoscaling`, `--min`, and `--max` no longer exist in the `clever k8s` commands. A cluster where you enabled the autoscaler now runs node auto-provisioning.

`--disable-node-autoprovisioning` uninstalls Karpenter, and deletes every NodePool of the cluster, yours included. It fails while nodes Karpenter created remain, and asks for a confirmation first, which `--yes` skips.

## Create and configure clusters

`clever k8s create` now picks the zone with `--zone`, joins a Network Group with `--network-group`, and caps the total vCPU and RAM of its worker nodes with `--max-cpu` and `--max-ram`. It prints the new cluster with `--format json`, and `--watch` waits for its node groups.

On an `ALL_IN_ONE` cluster, which runs pods on its control plane, `--nodegroup` no longer asks for a confirmation: Clever Tools adds the node group with a warning. `--yes` still works, but you can remove it from your scripts.

`clever k8s update` changes these ceilings, or removes them with `none`. It enables persistent storage with `--enable-persistent-storage`, which replaces `clever k8s add-persistent-storage`, and disables it once the cluster holds no volume or snapshot. On an `ACTIVE` cluster, it changes the topology, the flavor, or the replication factor of the control plane:

```bash
clever k8s update my-cluster --max-cpu 32 --max-ram none
clever k8s update my-cluster --enable-persistent-storage
clever k8s update my-cluster --topology DEDICATED_COMPUTE --flavor M
```

A change of the control plane may replace its machines, one at a time: the command asks for a confirmation first, which `--yes` skips. Leaving `ALL_IN_ONE` needs at least one ready worker node, where the workload pods of the control plane nodes then move.

## Upgrade Kubernetes

When an upgrade is available, `clever k8s version check` offers to install it, now with `No` as default answer. If you decline, or without a terminal, it prints the command to run and exits with `0`. With `--workers`, it also gives the versions of the worker nodes.

`clever k8s version update` upgrades the control plane then the workers, or only one of them with `--scope control-plane` or `--scope workers`. Without `--target`, it asks which one of the newer versions to install:

```bash
clever k8s version check my-cluster --workers
clever k8s version update my-cluster --target 1.36
clever k8s version update my-cluster --scope workers
```

An upgrade replaces the worker nodes. A node whose pods don't leave, for example because of a PodDisruptionBudget, makes it fail. With `--drain-policy force`, the platform deletes such a node after a shorter deadline instead.

## Recover a cluster

When an operation fails, the cluster is `FAILED`: `clever k8s get` now tells why, and which command to run next. `clever k8s resume` retries the operation that failed, and accepts `--drain-policy` for a failed upgrade or redeployment:

```bash
clever k8s resume my-cluster --drain-policy force --watch
```

On an `ACTIVE` cluster, `clever k8s reconcile` restores the components Clever Cloud manages, such as network, DNS, or storage, and removes those of disabled features. It reverts the changes made to them, without touching the nodes or the workloads.

`clever k8s redeploy` replaces every machine of an `ACTIVE` cluster, the control plane then the worker nodes, without changing its version or its shape. It asks for a confirmation first, which `--yes` skips, and accepts `--drain-policy` too:

```bash
clever k8s reconcile my-cluster --watch
clever k8s redeploy my-cluster --watch
```

## Node groups

`clever k8s nodegroups create` sets the Kubernetes labels and taints of the nodes with `--label` and `--taint`, which can't change later. `clever k8s nodegroups update` renames a node group with `--name`, and accepts `--drain-policy` for a lower `--count`. `clever k8s nodegroups nodes` lists the nodes of a node group, newest first, and filters them by status with `--status`:

```bash
clever k8s nodegroups create my-cluster backend M:2 --label tier=backend --taint dedicated=backend:NoSchedule
clever k8s nodegroups update my-cluster backend --name api --count 3
clever k8s nodegroups nodes my-cluster api --status FAILED
```

## Other Kubernetes changes

- Commands find clusters and node groups by name or ID
- `clever k8s quota` counts a GB as 10^9 bytes, like the API
- `clever k8s list` adds the version and the topology of each cluster
- `clever k8s delete` warns that it also deletes the Network Group created along with the cluster
- `clever k8s get` adds the API server, the zone, the Network Group, and the ceilings of a cluster
- The JSON output of `clever k8s quota` gives `cpu` and `ram` objects instead of `quota`, `usage`, and `remaining`
- `clever k8s activity` lists the status changes, items, and node lifecycle events, with new fields in JSON
- `clever k8s get-kubeconfig --endpoint network-group` targets the API server in the Network Group of the cluster

Each call to `clever k8s get-kubeconfig` creates a new kubeconfig with a cluster-admin certificate: keep the file secret.

## Materia TS add-ons

`clever ts list` lists your Materia TS add-ons, a product in private access, and `clever ts get` shows the endpoint, Warp 10 version, and quotas of one. `clever ts stats` summarizes its series, bytes stored and read, and points written, over the last three days by default, step by step with `--format json`. `clever ts quota` shows the usage of its quotas, and `clever ts quota set` changes them:

```bash
clever features enable ts
clever ts get my-ts
clever ts stats my-ts --since 1d
clever ts quota set my-ts --max-active-series 50000 --max-points-per-day 172800
```

`clever ts tokens` lists, creates, and revokes tokens, which expire after one month unless you set `--expiration`. A read token only reads the series that carry its labels, and a write token sets its labels on every series it writes. `clever ts tokens renewal` shows how long before expiry the platform renews the tokens it manages, and `clever ts tokens renewal set` changes it:

```bash
clever ts tokens create my-ts --kind read --name grafana --label env=prod
clever ts tokens revoke my-ts tsToken_xxx
clever ts tokens renewal set my-ts P2D
```

`clever ts tokens create` prints the value of the new token: store it securely. `clever ts tokens` leaves the values out of its table, and only prints them with `--format json`. Don't paste these outputs in an issue or a log.

## How to upgrade

To upgrade Clever Tools, follow the [update guide](/doc/tools/cli/install/update/) for the installation method you use. For example with `npm`:

```bash
npm install -g clever-tools
clever version
```

- [Learn more about Kubernetes in Clever Tools](/doc/tools/cli/kubernetes/)
- [Learn more about Kubernetes on Clever Cloud](/doc/deploy/kubernetes/)
- [Learn more about Materia TS](/doc/deploy/databases/materia-ts/)
- [Learn more about the Materia TS commands](/doc/cli-reference/#ts)
