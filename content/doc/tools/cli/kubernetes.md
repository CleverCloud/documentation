---
type: docs
linkTitle: Kubernetes
title: Clever Kubernetes Engine (CKE)
description: Create and manage Kubernetes clusters using Clever Kubernetes Engine from Clever Tools
keywords:
- kubernetes
- cke
- materia
- etcd
- k8s
- cluster
- topology
- node group
- node auto-provisioning
- karpenter
- csi
- persistent storage
- kubeconfig
- load balancers
- quota
- version
aliases:
- /doc/manage/cli/kubernetes
- /doc/cli/kubernetes
---

Clever Tools exposes the full lifecycle of [Clever Kubernetes Engine](/doc/deploy/kubernetes/): cluster creation, node groups and node auto-provisioning, version upgrades, recovery, and quota visibility. Once a cluster is `ACTIVE`, you drive it with `kubectl` like any other Kubernetes cluster.

- [Learn more about Kubernetes on Clever Cloud](/doc/deploy/kubernetes/)

## Prerequisites

Use Clever Tools 5.8 or later, and activate the `k8s` feature flag once per user account:

```bash
clever features enable k8s
```

Check the command set is available:

```bash
clever k8s
```

Use `--org` (or `-o`) to target an organisation by ID or unambiguous name. Commands find clusters and node groups by name or ID. Output format defaults to a human-readable table: pass `--format json` (or `-F json`) when you need structured output for scripts or pipelines.

## Create a cluster

To create a cluster, provide a name. Add `--watch` to wait until the cluster and its node groups are ready, and `--format json` to get the new cluster as JSON. Without `--watch`, the command returns once the deployment starts:

```bash
clever k8s create myCluster
clever k8s create myCluster --watch
clever k8s create myCluster --format json
```

Clever Tools defaults to the `ALL_IN_ONE` topology, with its smallest flavor and replication factor. Choose another control plane with `--topology`, `--flavor`, and `--replication-factor`. With `DISTRIBUTED`, the last two apply to every component of the control plane.

The `--nodegroup <flavor>:<count>` option adds an initial node group named `default`. Use it on `DEDICATED_COMPUTE` and `DISTRIBUTED` clusters, which otherwise have no worker. On `ALL_IN_ONE`, which runs pods on its control plane, it adds one with a warning.

You can also enable [node auto-provisioning](#node-auto-provisioning) or [persistent storage](#persistent-storage), pick a zone with `--zone`, and attach an existing Network Group with `--network-group`. Cap the vCPU and the RAM, in GB, that the worker nodes of the cluster may total with `--max-cpu` and `--max-ram`:

```bash
clever k8s create myCluster \
  --topology DEDICATED_COMPUTE --flavor S --replication-factor 3 \
  --cluster-version 1.36 \
  --description "Production cluster" \
  --tag env:prod --tag team:platform \
  --node-autoprovisioning \
  --persistent-storage \
  --nodegroup XS:3 \
  --max-cpu 32 --max-ram 32
```

The API checks the values: an unsupported version fails with the list of the available ones.

## List, get, and follow a cluster

To list your clusters with their name, ID, status, version, and topology, use:

```bash
clever k8s list
clever k8s list --format json
```

Add `--tag` to only list the clusters with this tag, and repeat it to require several tags:

```bash
clever k8s list --tag env:prod --tag team:platform
```

To get the details of a cluster, use the command below. It shows its topology, features, API server, zone, Network Group, ceilings, node groups, and load balancers. On a `FAILED` cluster, it also tells why and which command to run next:

```bash
clever k8s get myCluster
clever k8s get kubernetes_id -F json
```

To follow what happens on a cluster, read its events: status changes, items, and node lifecycle. The default limit is `50`:

```bash
clever k8s activity myCluster
clever k8s activity myCluster --limit 200
```

## Quota

The quota of an organisation counts the control planes and the node groups of its clusters. Each organisation starts with 40 vCPU and 40 GB of RAM across all its clusters: see [quotas and limits](/doc/deploy/kubernetes/#quotas-and-limits). To see the quota, its usage, and what remains, use:

```bash
clever k8s quota
clever k8s quota --format json
```

In JSON, `cpu` is in vCPU and `ram` in GB (10^9 bytes), as `--max-cpu` and `--max-ram` count them. Each object gives its `unit`, `quota`, `used`, and `remaining`, which is negative when the usage of the organisation exceeds its quota.

## Update a cluster

`clever k8s update` changes the name, description, features, control plane, and ceilings of a cluster. `none` removes a ceiling:

```bash
clever k8s update myCluster --name myCluster-eu --description "Production cluster, EU"
clever k8s update myCluster --topology DEDICATED_COMPUTE --flavor M
clever k8s update myCluster --max-cpu 32 --max-ram none
```

A cluster must be `ACTIVE` to change its features or control plane, but not both in one update. Changing the control plane may replace machines, one at a time, after a confirmation `--yes` skips. Clever Tools can't change the components of a `DISTRIBUTED` control plane.

To leave `ALL_IN_ONE`, the cluster needs at least one ready worker node, where the workload pods of the control plane nodes move. A failed change of topology leaves the cluster `FAILED`: resume it, or request the previous topology to revert it.

To change the tags of a cluster, enable the `tags` feature, then use `clever tags` with the ID of the cluster:

```bash
clever features enable tags
clever tags add kubernetes_id env:staging
clever tags remove kubernetes_id env:prod
```

## Node auto-provisioning

Instead of sizing node groups yourself, let the cluster scale its nodes. Node auto-provisioning creates and deletes nodes to fit the pods that wait for one. For this, Clever Cloud installs [Karpenter](https://karpenter.sh/) in the cluster. Enable it at creation, or later on an `ACTIVE` cluster:

```bash
clever k8s create myCluster --node-autoprovisioning
clever k8s update myCluster --enable-node-autoprovisioning
```

Karpenter comes with a default `NodePool` and `CleverNodeClass`, both named `clever-general-purpose`, so it provisions nodes once pods wait. They're yours to edit or delete. Once the cluster is `ACTIVE`, configure `kubectl` with its [kubeconfig](#get-the-kubeconfig-file) to see them:

```bash
kubectl get nodepools,clevernodeclasses
```

To add pools of your own, start from the `NodePool` and `CleverNodeClass` manifests of the [provider examples](https://github.com/CleverCloud/karpenter-provider-clever-cloud/blob/master/examples/README.md).

`clever k8s get` reports the features a cluster has installed, not the ones you asked for. Right after an activation, it shows `disabled (cluster reconciling)` while the cluster is `RECONCILING`, then `enabled` once Karpenter is in place. A deactivation reads the same way in reverse: `enabled (cluster reconciling)`, then `disabled`. To disable it, which uninstalls Karpenter, confirm or add `--yes`:

```bash
clever k8s update myCluster --disable-node-autoprovisioning
```

The command fails while the cluster still runs nodes Karpenter provisioned: first delete their workloads or their `NodePool`, and let Karpenter remove them. Disabling then deletes every `NodePool`, `NodeOverlay`, and `CleverNodeClass` of the cluster, default ones included.

## Persistent storage

Persistent storage installs a Ceph block storage driver in the cluster, through the Container Storage Interface (CSI). It comes with a default `StorageClass` named `csi-rbd-sc`, ready to back any `PersistentVolumeClaim`. Enable it at creation with `--persistent-storage`, or on an `ACTIVE` cluster. Disable it once the cluster holds no volume or snapshot:

```bash
clever k8s update myCluster --enable-persistent-storage
clever k8s update myCluster --disable-persistent-storage
```

## Get the kubeconfig file

Each call creates a new kubeconfig, with a cluster-admin certificate: keep the file secret. To get it and use it with `kubectl`, use:

```bash
(umask 077 && clever k8s get-kubeconfig myCluster > myCluster.kubeconfig)
export KUBECONFIG="$PWD/myCluster.kubeconfig"
kubectl get nodes
```

On `ALL_IN_ONE`, `kubectl get nodes` lists the control plane nodes. On the other topologies, the list stays empty until you add a node group. Add `--endpoint network-group` to reach the API server through the Network Group of the cluster, not its public address.

Once `KUBECONFIG` points at the file, drive the cluster with `kubectl` as usual, for example to deploy and expose an application:

```bash
kubectl get storageclasses
kubectl create deployment nginx --image=nginx
kubectl expose deployment nginx --port=80 --type=LoadBalancer
```

## Upgrade Kubernetes

To check the version of a cluster, and the versions its worker nodes run, use:

```bash
clever k8s version check myCluster
clever k8s version check myCluster --workers
```

When an upgrade is available and the cluster is `ACTIVE`, `version check` offers to start it, `No` by default. If you decline, without a terminal, or when `AI_AGENT` [names an AI agent](/doc/ai-llms/#ai-agent), it prints the command instead. To upgrade, name the target version, or pick a newer one:

```bash
clever k8s version update myCluster --target 1.36
clever k8s version update myCluster
```

By default, the upgrade starts with the control plane, then every node group. `--scope control-plane` only upgrades the control plane. `--scope workers` brings the workers to the version of the control plane, and replaces their nodes even when they already run it.

Upgrading the workers replaces their nodes. A node whose pods don't leave, for example because of a PodDisruptionBudget, then makes the upgrade fail: it's the `strict` drain policy, the default. `--drain-policy force` deletes such a node after a shorter deadline instead.

## Recover a cluster

When an operation fails, the cluster is `FAILED` and `clever k8s get` shows why, and which command to run next. While it's `FAILED`, you can resume or delete the cluster, and revert a failed change of topology. To retry the operation that failed, use:

```bash
clever k8s resume myCluster
clever k8s resume myCluster --drain-policy force --watch
```

`--drain-policy` applies when the failed operation is a redeployment or an upgrade. It isn't taken from the failed operation: without it, a node whose pods don't leave stops the operation again. A resumed redeployment replaces the control plane again.

To restore the components Clever Cloud manages in an `ACTIVE` cluster, such as network, DNS, or storage, use the command below. It removes the components of disabled features, and reverts your changes to the others, without touching the nodes or the workloads:

```bash
clever k8s reconcile myCluster
```

To replace every machine of a cluster, the control plane then the workers, without changing its version or shape, use the command below. On `ALL_IN_ONE`, the API server is unreachable for a few seconds, and the pods running on the control plane nodes restart:

```bash
clever k8s redeploy myCluster
clever k8s redeploy myCluster --drain-policy force --watch --yes
```

With `--watch`, these commands wait until the cluster is `ACTIVE` again, and fail if it ends `FAILED`. `redeploy`, and `resume` after a failed creation, also wait for every node group to be ready. With the `strict` drain policy, a node whose pods don't leave holds the operation until the drain deadline, then makes it fail. Stopping `--watch` with `Ctrl+C` doesn't stop the operation.

## Node groups

A node group is a pool of worker nodes of the same flavor. Create one with `--nodegroup` on `clever k8s create`, or later with `nodegroups create`, whose third argument is `<flavor>:<count>`. Set node labels and taints with `--label` and `--taint`, which you can repeat:

```bash
clever k8s nodegroups create myCluster workers XS:3
clever k8s nodegroups create myCluster backend M:2 --label tier=backend --taint dedicated=backend:NoSchedule
```

To inspect the node groups of a cluster, and list the nodes of one, newest first, use:

```bash
clever k8s nodegroups list myCluster
clever k8s nodegroups get myCluster workers
clever k8s nodegroups nodes myCluster workers
clever k8s nodegroups nodes myCluster workers --status FAILED
```

A node group changes only while the cluster is `ACTIVE` and the node group is `READY`, or `FAILED` for a drain retry, below. Follow a resize with `clever k8s nodegroups get`. Update its node count, name, description, or tag, but not its flavor, labels, or taints:

```bash
clever k8s nodegroups update myCluster workers --count 5
clever k8s nodegroups update myCluster backend --name api --description "API workloads"
```

A node group whose nodes don't drain fails, and `clever k8s nodegroups get` lists those nodes and why. To delete them anyway, retry with the `force` drain policy, which also applies when you lower the node count with `--count`:

```bash
clever k8s nodegroups update myCluster workers --drain-policy force
```

To delete a node group, which drains and removes its nodes, use the command below. Skip the confirmation with `--yes`:

```bash
clever k8s nodegroups delete myCluster workers
clever k8s nodegroups delete myCluster workers --yes
```

## Delete a cluster

Delete a cluster by name or ID. It also deletes the Network Group created along with it. Skip the confirmation with `--yes`:

```bash
clever k8s delete myCluster
clever k8s delete kubernetes_id --yes
```
