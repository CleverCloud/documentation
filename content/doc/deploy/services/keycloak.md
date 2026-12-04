---
type: docs
linkTitle: Keycloak
title: Keycloak
description: Run a managed Keycloak identity provider on Clever Cloud, for single sign-on with OpenID Connect, SAML, and LDAP, with its PostgreSQL database, themes, and plugins
keywords:
- keycloak
- identity access management
- authentication
- single sign-on
- oauth
- openid connect
- security
- wireguard
- multi instances
aliases:
- /doc/addons/keycloak
- /doc/deploy/addon/Keycloak
- /doc/keycloak
- /doc/services/keycloak
---

Keycloak is an open source identity and access management (IAM) solution that offers powerful authentication features for services and secure applications. Thanks to this add-on, you can deploy Keycloak in your organisation in just one click. It leverages all Clever Cloud features such as monitoring, scalability, high availability SLA, etc.

To fit the most common needs, the Keycloak add-on comes with batteries included: sensible defaults, easy migration with realms import/export, Keycloak Metrics, default theme, etc.

> [!NOTE] Feedback
> Share your feedback on the Keycloak operator on [the community page](https://github.com/CleverCloud/Community/discussions/categories/keycloak).

## Key features

Keycloak on Clever Cloud allows you to effortlessly set up a tailored authentication and access management solution, that you can adjust to your needs and workloads. It offers a wide panel of services such as:

- Secure Identity Management
- Single Sign-On (SSO)
- Centralized Administration
- Customizable Authentication (OAuth 2.0, LDAP, SAML, OpenID Connect, and more…)
- Easily load plugins and themes
- Multi Realms
- Monitoring and Logging
- Export and Import
- Support and Maintenance

## Need expert advice?

The Clever Cloud Keycloak add-on is designed to meet the most common needs, built with [Please Open-it](https://please-open.it/) and hosted on our services. For the most complex and loaded systems, our partner and Keycloak experts behind this add-on, can provide assistance: [contact us](mailto:sales@clever-cloud.com).

## How it works?

When you create the Keycloak add-on, Clever Cloud automatically deploys:

- A [Java](/doc/deploy/applications/java) instance with Keycloak pre-loaded and configured
- A [PostgreSQL](/doc/deploy/databases/postgresql) database
- A [FS Bucket](/doc/deploy/storage/fs-bucket) used for themes, plugins, and import/export storage needs

## Plan sizing

By default, Keycloak on Clever Cloud uses small-size resources, i.e:

- S Java
- XS Tiny Space PostgreSQL
- Less than 100 MB in FS Bucket

They are dimensioned to suit a majority of needs. Even if this Keycloak add-on might handle heavy traffic and an important number of simultaneous connections, the default configuration should handle the following load (based on [Keycloak](https://www.keycloak.org/high-availability/concepts-memory-and-cpu-sizing) sizing recommendation):

- 5 logins by second
- 90 credential grants by the second
- 70 refresh tokens by second

You can however manage and adjust them directly in the Console to fit your needs. You can for example change their settings, migrate to a larger storage database, etc. Vertical auto-scalability is available for this service. To run several instances, use [Secured Multi Instances](#secured-multi-instances). [Different plans for Java and PostgreSQL](https://www.clever.cloud/pricing/) are available on Clever Cloud.

Beyond its resources, the price of a Keycloak add-on depends on its monthly active users. An active user is one with session activity, such as a login or a token refresh, since midnight UTC on the first of the month. The dashboard of the add-on in the Console shows their number.

## Create a Keycloak add-on

### From the Console

1. [Create a new add-on](https://console.clever-cloud.com/users/me/addons/new) by clicking **Create** in the sidebar, then **Add-on**
2. Select the Keycloak add-on
3. You can skip linking the add-on to an application, it won't be needed
4. Enter a name for your Keycloak add-on and select the zone where you want it to be deployed
5. You'll have access to the Keycloak dashboard, your instance will be ready in a few seconds

![Keycloak Dashboard](/images/keycloak-dashboard.webp)

### Using the CLI

Make sure you have `clever-tools` installed locally. Please refer to the [setup guide](/doc/tools/cli/install/) if needed. In your terminal, run `clever addon create keycloak <name> --org <org>` (`--org` is optional). You'll get URLs to manage your Keycloak instance and the temporary credentials:

```bash
$ clever addon create keycloak myKeycloak
Add-on created successfully!
ID: addon_xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
Real ID: keycloak_xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
Name: mykeycloak

Your Keycloak is starting:
 - Access it: https://xxxxxxxxxxxxxxxxxxxx-keycloak.services.clever-cloud.com
 - Manage it: https://console.clever-cloud.com/addon_xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx

An initial account has been created, you'll be invited to change the password at first login:
 - Admin user name: cc-account-admin
 - Temporary password: xxxxxxxxxxxxxxxx
```

By default we use Clever Cloud's domain names for the web interface, but you can set custom domains at creation through the `access-domain` option:

```bash
clever addon create keycloak myKeycloakName --option access-domain=keycloak.example.com
```

These domains' DNS configuration needs to point to Clever Cloud's servers. For example, if the Keycloak add-on is deployed in the `par` (Paris) region, you need to create CNAME records pointing to `domain.par.clever-cloud.com.`.

Refer to the [Clever Tools documentation](/doc/tools/cli/addons) for more details on add-on creation.

## Secured Multi Instances

Keycloak instances share sessions, authorization codes and caches through an Infinispan cluster. As this cluster traffic is unencrypted, Clever Cloud links instances through a [Network Group](/doc/network/network-groups), a private network encrypted with [WireGuard](https://www.wireguard.com/). This feature is called Secured Multi Instances.

When you enable Secured Multi Instances from the Keycloak dashboard or with [Clever Tools](/doc/tools/cli/operators/#network-groups), Clever Cloud:

- Creates a Network Group and adds the Java application to it
- Sets the Java application scaling to exactly 2 instances, as both minimum and maximum, replacing any existing horizontal scaling configuration
- Restarts the application so instances join the cluster

Disabling the feature removes the Network Group, sets the Java application back to 1 instance and restarts it.

With Secured Multi Instances enabled, you're billed for two Java instances of your application. If you also need a more resilient database, contact your sales representative or [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice).

### Check the cluster

`clever keycloak get myKeycloak` shows whether the Network Group is enabled. Once the application has restarted, the latest `Received new cluster view for channel ISPN` line in the logs lists as many members as running instances, such as `(2)`. Each instance also reports physical addresses on the Network Group private network. With several instances, a `no cluster defined, use only local caches` line means they aren't clustered: check that Secured Multi Instances is enabled, then restart the application. An instance may log `becoming singleton` while the cluster forms, so rely on the latest cluster view instead.

### Run more than 2 instances

You can raise the instance count of the Java application after enabling Secured Multi Instances. Enabling or disabling the feature always replaces the instance count you set. Each instance opens up to `CC_KEYCLOAK_DB_POOL_MAX_SIZE` connections to PostgreSQL, 25 by default, so the total grows with the instance count. Make sure your PostgreSQL plan accepts this total, or upgrade it to a plan with more available connections.

> [!WARNING] Scale through Secured Multi Instances only
> Don't raise the instance count of the Java application without enabling Secured Multi Instances. Instances then run as isolated singletons: an authorization code issued by one instance fails on the other with `CODE_TO_TOKEN_ERROR` or `invalid_code`.

## Version management

To change the version of a Keycloak add-on on Clever Cloud, you can:

- Use the Console Dashboard
- Use [Clever Tools](/doc/tools/cli/operators/)
- Update the `CC_KEYCLOAK_VERSION` environment variable of the underlying Java Application and rebuild it

## Accessing the Keycloak interface

Once you have created your add-on, go to the Console Keycloak Java runtime page and click "Open the application". You also can get the Keycloak add-on URL from the Clever Cloud console, in the information panel of your Keycloak add-on.

The admin interface is accessible on the `/admin` endpoint. The default user and password are provided in the Java application by the environment variables `CC_KEYCLOAK_ADMIN` and `CC_KEYCLOAK_ADMIN_DEFAULT_PASSWORD`.

A password change is requested at the first connection.

### Bootstrap admin client

You can set up a new client with the `admin` role for `master` realm during build time using `CC_KEYCLOAK_BOOTSTRAP_ADMIN_CLIENT_ID` and `CC_KEYCLOAK_BOOTSTRAP_ADMIN_CLIENT_SECRET` environment variables of the Java application. Once created, delete the environment variables from your application.

Bootstrap client [should be temporary](https://www.keycloak.org/server/bootstrap-admin-recovery) and is mostly necessary for provisioning.

## Realms management

The number of realms significantly impacts the overall performances. **Use as few realms as possible.**

**The recommended way** to create realms is by using the environment variables of the Java application of the Keycloak add-on. Thus, it comes with an optimized configuration such as brute-force detection and specific metrics:

- In the Java application, go to the `Environment variables` panel and in the `CC_KEYCLOAK_REALMS` environment variable, declare as many realms as you need, separated by a `,`. For example `CC_KEYCLOAK_REALMS=realm_1,realm_2` declares `realm_1` and `realm_2`.
- Restart the application after the change.

You can also create a realm from the Keycloak administrator console. On the dropdown menu from the top left corner, click `create realm`.

> [!NOTE]
> Starting with `26.2` release, Keycloak add-ons on Clever Cloud come with `admin-cli` client disabled by default. If you need it for provisioning through a `direct access grant`, you must enable it first.

### Exporting realms data

You can create a partial export using the Keycloak console:

- From the `Realm Settings` panel
- On the top right, click the dropdown`action` menu
- Select `partial Export`
- A cold export can be done at the build

You can create a full export using the environment variables of the Keycloak Java application:

- Go to the Keycloak Java application in the Clever Cloud Console
- In the Java application, create the `CC_KEYCLOAK_EXPORT_REALMS` environment variable
- Set the realms you want to export, separated by a `,`
- Rebuild the Java application from the Clever Cloud console

It's a total export, including the client's secrets and hashed password. Exported realms are available in `realms/export` folder of the FS Bucket.

### Importing realms data

Uploading previously exported data in `realms/import` folder in the associated FS Bucket enables importing realms data. The import process starts after rebuilding the Java application.

## Send emails

Keycloak sends emails to verify the address of a user, reset a password, or ask for another required action. Configure an SMTP server for each realm, such as a [MailPace](/doc/deploy/services/mailpace/) add-on. Get its API key with `clever addon env <addon-id>`, in `MAILPACE_API_KEY`. Then, in the Keycloak administration console, select the realm, open **Realm settings** > **Email**, and set:

- **From**: an address on the domain you [verified in MailPace](/doc/deploy/services/mailpace/#verify-your-domain)
- **Host**: `smtp.mailpace.com`, with **Port** `465`, **Enable SSL** on, and **Enable StartTLS** off
- **Authentication** enabled, with the API key as **Username** and **Password**

Then click **Save**.

## Custom Themes and Plugins

Keycloak uses an [FSBucket](/doc/deploy/storage/fs-bucket) to install themes and plugins. To deploy a custom theme or custom plugin, simply download them into the respective `themes` or `providers` folder in your FSBucket.

## Trust custom CA certificates

Starting with version `26.7.5`, Keycloak can trust the internal certificate authority of an LDAPS directory, an identity provider, or a webhook. Upload its CA certificates to the `truststores` folder of the add-on's [FS Bucket](/doc/deploy/storage/fs-bucket), then restart the Java application. Keycloak loads them at each start, so a restart is enough to add or remove a certificate.

If the `truststores` folder doesn't exist in the FS Bucket, rebuild the add-on first: the build creates it.

Keycloak reads these files, in the `truststores` folder and the folders it contains:

- PEM files holding one or more certificates, or a single DER certificate, with a `.pem`, `.crt`, `.cer`, or `.ca` extension
- PKCS12 files without password, with a `.p12`, `.pfx`, or `.pkcs12` extension

It ignores private keys and other files. The logs report each file at startup, as `Truststores: installed <file>`, or `Truststores: REJECTED <file>` when Keycloak can't read it. A rejected file doesn't prevent Keycloak from starting. `KC_TRUSTSTORE_PATHS` still applies.

## IP filtering

You can restrict who can reach your Keycloak instance with two complementary mechanisms: a per-endpoint filter that blocks traffic before authentication runs, and an in-realm authentication flow that filters at sign-in time. They can be used together.

### Per-realm, on admin, public and SCIM endpoints

Starting with version `26.7.5`, the Keycloak add-on can filter incoming requests based on the client's public IP. Rules apply to each realm and to each category of endpoints: admin console and admin API, public endpoints, and SCIM provisioning.

Set them in environment variables of the Java application. Each variable accepts comma-separated IPv4 or IPv6 addresses and Classless Inter-Domain Routing (CIDR) ranges. Blocked requests receive an `HTTP 403` response, such as `Access denied - Admin of realm master`.

| Variable                         | Scope                                                                                     | Protected paths                               |
| -------------------------------- | ----------------------------------------------------------------------------------------- | --------------------------------------------- |
| `CC_KEYCLOAK_ADMIN_IPS_<REALM>`  | Admin endpoints of a given realm                                                          | `/admin/<realm>/*`, `/admin/realms/<realm>/*` |
| `CC_KEYCLOAK_PUBLIC_IPS_<REALM>` | Public endpoints of a given realm (login, tokens, user authentication)                    | `/realms/<realm>/*`                           |
| `CC_KEYCLOAK_SCIM_IPS_<REALM>`   | SCIM provisioning endpoints of a given realm (requires the `scim-api` feature, see below) | `/realms/<realm>/scim/*`                      |
| `CC_KEYCLOAK_ADMIN_IPS`          | Global fallback for admin endpoints not covered by a per-realm rule                       | `/admin/*`                                    |

Realm names in the variables match regardless of case: `CC_KEYCLOAK_ADMIN_IPS_MASTER` protects the `master` realm. With a custom HTTP path in `KC_HTTP_RELATIVE_PATH`, the protected paths start with this prefix. The add-on checks each request against the most specific rule only:

- Paths that no rule matches aren't filtered
- A per-realm admin rule replaces `CC_KEYCLOAK_ADMIN_IPS` for this realm
- A SCIM rule replaces the public rule for the SCIM endpoints of this realm

A per-realm admin rule doesn't protect the admin API of other realms, which administrators of the `master` realm can reach. Set `CC_KEYCLOAK_ADMIN_IPS` to cover them. If you set none of these variables, Keycloak keeps its standard public behavior.

For example, to allow only two office IPs to reach the `master` realm admin console, restrict the `production` realm to your application servers and reserve its SCIM endpoints for your identity sync server:

```bash
CC_KEYCLOAK_ADMIN_IPS_master="203.0.113.10,203.0.113.11"
CC_KEYCLOAK_PUBLIC_IPS_production="198.51.100.10,198.51.100.11"
CC_KEYCLOAK_SCIM_IPS_production="198.51.100.42"
CC_KEYCLOAK_ADMIN_IPS="203.0.113.10"
```

The deployment fails, and its logs explain why, in these cases:

- A variable lists no address
- Two variables configure the same paths
- An entry isn't an IP address or a CIDR range

> [!NOTE] Enabling the SCIM endpoints
> SCIM was introduced in Keycloak `26.6` as an [experimental feature](https://www.keycloak.org/2026/04/scim-as-experimental-feature) and is disabled by default. The `CC_KEYCLOAK_SCIM_IPS_<REALM>` filter only takes effect once SCIM is enabled. Add `scim-api` (comma-separated if you already have other entries) to the `KC_FEATURES` environment variable of the Java application and rebuild it — `KC_FEATURES` is a build-time setting, so a simple restart is not enough. Once the rebuild completes, enable SCIM on each target realm from the Keycloak admin console (Realm Settings, *SCIM API Enabled* toggle) where the SCIM base URL is also displayed.

#### Clients behind a proxy

Filters check the client IP that the Clever Cloud load balancer adds to `X-Forwarded-For`, not the addresses a client writes in it. Behind a CDN, a web application firewall (WAF), or a corporate proxy, this address is the proxy's.

List these proxies in `CC_KEYCLOAK_TRUSTED_PROXIES`, as comma-separated addresses and CIDR ranges. Keycloak and the filters then see the client IP behind up to three proxies in a row. An entry can't be a Clever Cloud load balancer address, or the deployment fails.

```bash
CC_KEYCLOAK_TRUSTED_PROXIES="198.51.100.0/24, 203.0.113.25"
```

### At the realm authentication flow level

Two specific authentication flows with an IP-address-based filter are created by default and assigned to the `security-admin-console` and `admin-cli` clients. They run at sign-in time, inside Keycloak. To use them (do this on each realm you want to protect):

- Enable "PLEASE-OPEN.IT Authenticator IP Range" to "Required"
- Click on the crank to access parameters
- Set IPs with authorized access

You can also assign these flows to your own clients if needed.

## Grafana dashboard & Metrics

Since version `25.06`, Keycloak add-on exposes [Prometheus](https://prometheus.io/) metrics on port `9000`. Use Clever Cloud's [Grafana integration](/doc/observability/metrics/#publish-your-own-metrics) to visualize them.

You can also use a Grafana dashboard ready to import, available starting with Keycloak `26.2` release:

- Go to the `Metrics in Grafana` section of your organisation or personal space in [Console](https://console.clever-cloud.com/)
- Open Grafana, click on the `+` icon in the upper right corner and select `Import` dashboard
- Import this [JSON file](https://cc-keycloak.cellar-c2.services.clever-cloud.com/keycloak-grafana-dashboard.json)

Then you'll have a `Keycloak dashboard` in your Grafana folders. Just select your Keycloak add-on in the `runtime section`, you'll automatically get instance information, metrics, cache and performance data, etc.

## Hostnames

By default, your Keycloak instance is exposed through a Clever Cloud domain, as mentioned in the `Service dependencies` tab of your add-on.

### Custom hostname

You can use your own domain. [Just set it](/doc/manage/domain-names) in the `Domains` section of the Java application of the Keycloak add-on. Then, edit the `CC_KEYCLOAK_HOSTNAME` environment variable, apply this change and restart the application.

### Admin hostname

By default, Keycloak expose administration console on the same hostname, but [you can use another one](https://www.keycloak.org/server/hostname#_exposing_the_administration_console_on_a_separate_hostname). Add its domain to the application and set it through the `CC_KEYCLOAK_HOSTNAME_ADMIN` environment variable. Then apply this change and restart the application.

## Known issues

### Java application deployment may fail

> Sometimes, application dependencies such as PostgreSQL may take a longer time to start. Wait and relaunch the deployment to fix this issue

- On the `Overview` tab from the Java application page
- Click `RE-BUILD AND RESTART`
