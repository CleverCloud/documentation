---
type: docs
linkTitle: Load balancers
title: Kubernetes load balancer services
description: Expose Kubernetes workloads on Clever Kubernetes Engine, in public beta, with TCP and UDP LoadBalancer services, choose their size, get the client address with the PROXY protocol, and send the traffic of your pods out through a load balancer
keywords:
- kubernetes
- cke
- load balancer
- loadbalancer service
- annotations
- externalTrafficPolicy
- health check
- proxy protocol
- udp
- flavor
- egress
- egressgateway
---

A Kubernetes Service of type `LoadBalancer` exposes your workloads to the internet. On Clever Kubernetes Engine (CKE), the cloud controller manager of your cluster gives each of these Services a dedicated layer 4 load balancer. Like the [load balancers](/doc/network/load-balancers/) of applications, it runs Sōzu. It has its own public IPv4 addresses, two with the default flavor. The controller keeps it in sync with the Service, its ports, and the nodes of the cluster.

This page explains how these load balancers route and check traffic, and how to configure them with annotations on the Service. The [Kubernetes page](/doc/deploy/kubernetes/#deployment-with-a-load-balancer-service) shows a first deployment, and lists the [quotas](/doc/deploy/kubernetes/#quotas-and-limits) that apply to load balancers.

> [!NOTE] Clever Kubernetes is in public beta
> Load balancers aren't billed during the public beta. The [Kubernetes page](/doc/deploy/kubernetes/) explains how to activate Clever Kubernetes.

## How a load balancer routes traffic

The load balancer opens one listener for each port of the Service, with the protocol of this port. A Service can mix TCP and UDP ports. Each listener sends the traffic to every node of the cluster, on the node port of the Service port. The nodes then deliver this traffic to the pods of the Service. Keep `allocateLoadBalancerNodePorts` at its default, `true`: without node ports, the traffic can't reach the nodes.

```mermaid
flowchart LR
    Client --> LB[Load balancer<br/>public IPv4 addresses]
    LB -->|node port| Node1[Node 1]
    LB -->|node port| Node2[Node 2]
    Node1 --> Pod1[Pod]
    Node2 --> Pod2[Pod]
```

The datagrams of a UDP flow, from the same client address and port, stay on the same node. When a node joins or leaves the cluster, the controller adds or removes it in place. The listeners stay up, and the connections and flows to the other nodes go on.

The load balancer works at layer 4: it doesn't terminate TLS, and doesn't filter clients. `loadBalancerSourceRanges` has no effect, and `loadBalancerIP` can't choose its addresses. To serve HTTPS, run an ingress controller behind the load balancer.

Once the load balancer is ready, its addresses appear in the `EXTERNAL-IP` column of `kubectl get service`. The controller also writes its domain name in the `clever-cloud.com/load-balancer-domain` annotation of the Service. To serve the Service on your own domain, point a `CNAME` record to this domain name:

```bash
kubectl get service nginx-service \
  -o jsonpath='{.metadata.annotations.clever-cloud\.com/load-balancer-domain}'
```

The controller stores the load balancer in this annotation and in `clever-cloud.com/load-balancer-id`. Don't edit or remove them: the controller uses them to find the load balancer, and to delete it with the Service.

## Annotations

Annotations on the Service configure its load balancer:

| Annotation                                                     | Values                                                                        | Read            |
| -------------------------------------------------------------- | ----------------------------------------------------------------------------- | --------------- |
| `clever-cloud.com/load-balancer-flavor`                        | `XS-duo`, `XS-quattro`, `S-duo`, `S-quattro`, `M-quattro`, `M-octo`, `L-octo` | At creation     |
| `clever-cloud.com/load-balancer-proxy-protocol`                | `true`, `tcp`, `udp`, `false`                                                 | On every change |
| `clever-cloud.com/load-balancer-proxy-protocol-every-datagram` | `true`, `false`                                                               | On every change |
| `clever-cloud.com/load-balancer-egress-own-traffic`            | `true`, `false`                                                               | On every change |

The controller applies the other annotations each time you set, change, or remove them, without interrupting the listeners.

A flavor or PROXY protocol value that the controller can't read fails the Service with an event. With such a flavor, the Service gets no load balancer. With such a PROXY protocol value, its load balancer stays unchanged. An empty value fails too: to get the default, remove the annotation. The egress annotation only gets refused, as [its section](#the-pods-of-a-service) explains. [Troubleshoot a load balancer](#troubleshoot-a-load-balancer) explains how to find these events.

## Choose the size of the load balancer

The `clever-cloud.com/load-balancer-flavor` annotation sets the size of the load balancer. Without this annotation, the load balancer gets `XS-duo`, the smallest flavor of the list:

```yaml {filename="service.yaml",hl_lines=[6]}
apiVersion: v1
kind: Service
metadata:
  name: nginx-service
  annotations:
    clever-cloud.com/load-balancer-flavor: M-octo
spec:
  type: LoadBalancer
  selector:
    app: nginx
  ports:
    - protocol: TCP
      port: 80
      targetPort: 80
```

The letter of the flavor sets the resources of each instance of the load balancer. Its suffix sets the number of instances: two for `-duo`, four for `-quattro`, and eight for `-octo`. Each instance has its own public IPv4 address.

The controller reads the flavor only when it creates the load balancer: changing the annotation afterward doesn't resize it. To change the size, delete and recreate the Service, which also changes its public addresses.

The [quotas](/doc/deploy/kubernetes/#quotas-and-limits) of the organisation count the public addresses of each load balancer, and the instances, memory, and connections of its flavor. A larger flavor therefore leaves less room for your other load balancers.

## How the load balancer checks the nodes

The load balancer probes each node, and only sends traffic to the nodes that pass. The controller derives these probes from the Service, so there is nothing to configure. The `externalTrafficPolicy` of the Service chooses what they check.

With the default `Cluster` policy, every node accepts the traffic, and forwards it to a ready pod, which can run on another node. This spreads the load evenly across the pods, at the cost of an extra hop. The probe then targets the health port of the node network proxy, port `10256`. It takes out the nodes that are down, and the nodes Kubernetes is removing.

With `externalTrafficPolicy: Local`, a node only delivers the traffic to the pods it runs, and drops it when it runs none. Kubernetes then allocates a health check node port to the Service, on which each node reports whether it runs a ready pod. The load balancer probes this port, so the traffic only reaches the nodes running a ready pod:

```yaml {filename="service.yaml",hl_lines=[9]}
apiVersion: v1
kind: Service
metadata:
  name: nginx-service
spec:
  type: LoadBalancer
  selector:
    app: nginx
  externalTrafficPolicy: Local
  ports:
    - protocol: TCP
      port: 80
      targetPort: 80
```

Neither policy gives your pods the address of the client. With `Local`, they see a private address of the load balancer. With `Cluster`, they may see the address of a node, when it forwards the traffic to a pod on another node. The [PROXY protocol](#get-the-client-address-with-the-proxy-protocol) gives them the address of the client.

The load balancer probes each node every 5 seconds, with a timeout of 2 seconds. A node leaves the rotation after 2 failed probes, within about 10 seconds, and comes back after 2 successful ones. When every node fails, the load balancer still sends the traffic to all of them.

### UDP ports

The load balancer checks a UDP port with a TCP connection. With `Cluster`, it connects to port `10256` of each node, which tells whether the node is up. A node Kubernetes is removing keeps getting new UDP flows until it stops.

With `Local`, the load balancer connects to the node port of a TCP port of the same Service. A node accepts this connection only when it runs a ready pod listening on this TCP port. The probe uses the TCP port with the same number as the UDP port, or else the first TCP port:

```yaml {filename="service.yaml",hl_lines=[11,14,17]}
apiVersion: v1
kind: Service
metadata:
  name: livekit
spec:
  type: LoadBalancer
  selector:
    app: livekit
  externalTrafficPolicy: Local
  ports:
    - name: rtc-tcp
      protocol: TCP
      port: 7881
    - name: rtc-udp
      protocol: UDP
      port: 7882
    - name: turn-udp
      protocol: UDP
      port: 3478
```

Here, the load balancer checks both UDP ports through `rtc-tcp`. The TCP port stands for the UDP ports. A pod whose UDP side fails while its TCP side still works keeps getting UDP traffic. Put the ports of another application in another Service, so that the probe follows the right pods.

A `Local` Service without a TCP port gets no probe on its UDP ports. The load balancer sends their traffic to every node, and the nodes without a ready pod drop it. To avoid this, add a TCP port the same pods serve, use `Cluster`, or run the pods on every node with a DaemonSet.

The probes only steer new flows: a UDP flow already established with a node stays on it until it goes idle.

## Get the client address with the PROXY protocol

To give your pods the address of the client, enable the [PROXY protocol](https://www.haproxy.org/download/3.2/doc/proxy-protocol.txt) with an annotation. The load balancer then writes a PROXY protocol version 2 header in front of the traffic it sends. The value of `clever-cloud.com/load-balancer-proxy-protocol` chooses the ports that get it:

| Value                     | TCP ports | UDP ports |
| ------------------------- | --------- | --------- |
| `false`, or no annotation | No header | No header |
| `tcp`                     | Header    | No header |
| `udp`                     | No header | Header    |
| `true`                    | Header    | Header    |

On a TCP port, the header starts each connection. On a UDP port, it precedes the first datagram of each flow. Some UDP servers expect it in front of every datagram instead: for them, set `clever-cloud.com/load-balancer-proxy-protocol-every-datagram` to `true`. It only applies to the UDP ports that get the header: setting it to `true` when none of them does fails the Service.

```yaml {filename="service.yaml",hl_lines=[6]}
apiVersion: v1
kind: Service
metadata:
  name: nginx-service
  annotations:
    clever-cloud.com/load-balancer-proxy-protocol: "true"
spec:
  type: LoadBalancer
  selector:
    app: nginx
  ports:
    - protocol: TCP
      port: 80
      targetPort: 80
```

Your application must expect the header on every port that receives it, or it reads the header as data and fails. For example, NGINX reads it with the `proxy_protocol` parameter of its [`listen` directive](https://nginx.org/en/docs/http/ngx_http_core_module.html#listen). Its [real IP module](https://nginx.org/en/docs/http/ngx_http_realip_module.html#real_ip_header) then takes the client address from it. Replace the `default.conf` file of the NGINX image with this one, from a ConfigMap for example:

```nginx {filename="default.conf"}
server {
    listen 80 proxy_protocol;
    set_real_ip_from 0.0.0.0/0;
    real_ip_header proxy_protocol;

    location / {
        root /usr/share/nginx/html;
    }
}
```

`set_real_ip_from 0.0.0.0/0` trusts the header from any client. Keep this line only when clients can reach NGINX through the load balancer alone, and through no other path, such as another Service.

On a Service mixing TCP and UDP, use `tcp` or `udp` to send the header only to the ports whose application reads it. Many media servers, for example, don't read it on their UDP ports.

While the header is on, the status of the Service sets `ipMode: Proxy`. Pods that connect to its public address then go through the load balancer, and get the header on the same ports as external clients. With `tcp` or `udp`, the ports of the other protocol also take this extra hop. The health checks that the load balancer sends to the nodes never carry the header.

## Send the traffic of your pods through a load balancer

The connections your pods open to the internet leave from the address of their node. Some workloads need to leave from the address of the load balancer their clients reach. Game servers that register with a master server, or WebRTC servers that discover their public address, are examples.

A cluster can send this outgoing traffic through a single load balancer, chosen in one of two ways:

- The load balancer of a Service, for the pods of this Service
- A load balancer dedicated to an `EgressGateway`, for every pod of the cluster

The traffic leaves through one instance of the load balancer at a time, from its public address. Allow every address of the load balancer on the remote side. Traffic between pods, traffic to the Services of the cluster, and traffic from `hostNetwork` pods don't go through it.

When this instance fails, another one takes over with another address: the established TCP connections break, and UDP peers see the new address. When no instance answers, the traffic leaves from the address of the node again.

### The pods of a Service

Set `clever-cloud.com/load-balancer-egress-own-traffic` to `true` on a `LoadBalancer` Service. The traffic the pods of its selector open, in any protocol, then leaves through its load balancer. Only pods in its namespace match. The load balancer keeps serving the Service:

```yaml {filename="service.yaml",hl_lines=[6]}
apiVersion: v1
kind: Service
metadata:
  name: livekit
  annotations:
    clever-cloud.com/load-balancer-egress-own-traffic: "true"
spec:
  type: LoadBalancer
  selector:
    app: livekit
  ports:
    - name: rtc-tcp
      protocol: TCP
      port: 7881
    - name: rtc-udp
      protocol: UDP
      port: 7882
```

The nodes check the load balancer through the first TCP port of the Service, so the Service needs a selector and a TCP port. Otherwise, the controller refuses the annotation with an `EgressRefused` event, as it does for a value it can't read. The Service then keeps serving incoming traffic. Until the Service has its load balancer, it gets an `EgressPending` event.

### Every pod of the cluster

Create an `EgressGateway` to send the traffic of every pod of the cluster, whatever its namespace, through a load balancer of its own. This load balancer has no listener: it only carries outgoing traffic. It counts in the [quota](/doc/deploy/kubernetes/#quotas-and-limits) of the organisation like the load balancer of a Service:

```yaml {filename="egress-gateway.yaml"}
apiVersion: networking.clever-cloud.com/v1alpha1
kind: EgressGateway
metadata:
  name: default
spec:
  flavor: XS-duo
```

The `flavor` field takes the values of the [flavor annotation](#choose-the-size-of-the-load-balancer), and defaults to `XS-duo`. A value the controller can't read sets the `Refused` condition. As with a Service, the controller reads it only when it creates the load balancer. The resource is cluster-wide, without namespace. Its `Ready` condition turns `True` once the load balancer can carry the traffic. `kubectl get` then shows the load balancer and its public addresses:

```bash
kubectl get egressgateway default
```

Deleting the `EgressGateway` stops sending the traffic through the load balancer, then deletes the load balancer.

### One egress at a time

When a cluster holds several of these resources, the oldest one that the controller accepts applies. The others have no effect: their event or condition names the resource that applies, and what to remove. A Service gets an `EgressConflict` event, and an `EgressGateway` a `Conflict` condition. Once you remove the resource that applies, the next one takes over.

The age counts from the creation of the resource, not of the annotation. Annotating a Service created long ago therefore takes the egress away from a more recent `EgressGateway`.

## Troubleshoot a load balancer

The controller never publishes an address it doesn't have: a Service keeps `<pending>` in its `EXTERNAL-IP` column until its load balancer has a usable address. To find the reason, describe the Service and look for a `SyncLoadBalancerFailed` event:

```bash
kubectl describe service nginx-service
```

The controller retries with a delay growing from 5 seconds to 5 minutes, so a transient failure clears up by itself. These causes need your action:

- **The IP address quota**: the event shows the `507` status code
- **An annotation it can't read**: fix the value the event names, or remove the annotation
- **A load balancer without an IPv4 address**: the event says it `has no usable IPv4 address`
- **The load balancer quota**: the event says `load balancer quota reached for the organisation`
- **A `clever-cloud.com/load-balancer-id` annotation that names a deleted load balancer**: remove the annotation

To raise the quotas of your organisation, see [Quotas and limits](/doc/deploy/kubernetes/#quotas-and-limits). A load balancer gets its addresses only when the controller creates it: delete and recreate a Service whose load balancer has no IPv4 address.

Once you remove a stale `clever-cloud.com/load-balancer-id` annotation, the controller creates a new load balancer. This annotation also blocks the deletion of the Service: remove it to let the deletion complete.

The egress events, such as `EgressRefused` or `EgressConflict`, appear in the same output. For an `EgressGateway`, read its conditions with `kubectl describe egressgateway default`.
