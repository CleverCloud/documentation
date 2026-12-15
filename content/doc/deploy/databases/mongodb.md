---
type: docs
linkTitle: MongoDB
title: MongoDB
description: Create a managed MongoDB 4.0 database on Clever Cloud, the last version under an open source license, with daily backups, monitoring, and optional encryption at rest on dedicated plans
keywords:
- mongodb
- nosql database
- document database
- mongodb hosting
- database backups
- cloud mongodb
aliases:
- /deploy/addon/mongodb/mongodb
- /doc/addons/mongodb
- /doc/databases/mongodb
- /doc/deploy/addon/mongodb
- /doc/deploy/addon/mongodb/managing-mongodb
- /doc/deploy/addon/mongodb/mongodb
- /doc/mongodb
- /doc/mongodb-hosting
---
## Overview

MongoDB is an open source NoSQL document-oriented database. We provide these databases with daily backups and monitoring for both shared and dedicated plans.

For code written for a more recent version of the MongoDB API, create a PostgreSQL add-on with [DocumentDB](/doc/deploy/databases/documentdb/). This open-source document database supports a large part of this API, and works with MongoDB drivers and tools, such as `mongosh`.

## Supported Versions

In order to comply with [MongoDB Server Side Public License](https://www.mongodb.com/licensing/server-side-public-license), the version currently installed by the add-on is:

{{< software_versions_shared_dedicated mongo>}}

### Higher Versions

If you purchased a higher version from MongoDB and you want to deploy your database on Clever Cloud, [contact us](https://www.clever.cloud/contact/).

> [!NOTE] No DEV plan
> The DEV plan isn't available for MongoDB.

### Important note about fair use on DEV plans

Heavy usage of DEV databases may impact the shared cluster they rely upon. It will degrade performance of the other databases. To that extent, DEV plan has a limit of **15 operations/second**. Going above the limit might disconnect your database.

{{% include "shared/db-backup" %}}

## Database Migration Process

The migration process is pretty much the same for each of these cases:

- migrating from a Clever Cloud shared database to a dedicated one
- migrating from an external database to a Clever Cloud one
- migrating between Clever Cloud Databases

The process consists in three steps:

1. First, perform a backup and download it, either with the Clever Cloud add-on dashboard or the `mongodump` command from your workstation.
2. Install `mongorestore` (a tool packaged with [MongoDB](https://docs.mongodb.com/manual/administration/install-community/))
3. On your workstation, use the taylor-made `mongorestore` command line located in your mongodb dashboard page (open the "Backup" panel and click on the "Restore" link to find the complete command line to perform the database import). If needed, change the `nsFrom` and `nsTo` flags, depending on what you actually want to do (importing this database in another, importing another to this one, …).

## Encryption at rest

Encryption at rest is available on MongoDB. You can have more information on the [dedicated page](/doc/security/encryption-at-rest)

{{% include "shared/db-migration" %}}

## Can I use Mongo Ops Manager on Clever Cloud?

To be able to use [Mongo Ops Manager](https://www.mongodb.com/products/ops-manager), you'll need a valid MongoDB Enterprise Advanced subscription and to deploy a [Linux version of their manager solution](https://www.mongodb.com/try/download/ops-manager). If you haven't purchased any license from MongoDB and you are using the Community version, you might be looking for a similar service for your databases.

### Does Clever Cloud provide a similar service?

The features available with Mongo Ops Manager could be relevant if you managed your infrastructure and the maintenance of your MongoDB databases yourself. However, if you use Clever Cloud to access our Mongo add-ons, you are already opting for a managed service, and will therefore benefit from the following features similar to Mongo Ops Manager:

- **A centralized interface** to access your database settings and perform operations on them.
- **A monitoring and alert system** that can be configured with Grafana. See ([this example with Slack alerts](https://www.clever.cloud/blog/features/2021/12/03/slack-alerts-for-grafana/)).
- **A backup and restore system** already configured for our add-ons (customizable upon request) with easy migration and one-click importation.
- The ability to **automate tasks** with our CLI.
- **Enhanced security** through our default access management on Clever Cloud (encryption at rest, default unauthorized super admin operations, etc.).

Note that these features are available for all our databases add-ons, in addition to MongoDB.

**The managed databases provide an advantage if you want to avoid the complexity of installing and deploying databases** and if you want simple-to-use management and monitoring tools.

## 🔑 Rights and permissions

Clever Cloud configures and maintains the MongoDB server. You have **standard access** to the database through the **owner** role, but some administrative operations and server settings aren't available directly. This ensures optimal performance and security.

Authorized actions:

- Manage collections (create, delete…).
- Manage indexes.
- Manage documents.

The following actions aren't available directly:

- Database administration (for example you won't be able to create new databases).
- Users administration (you won't be able to create other users than the one handled with our control plane, i.e. the base owner and read-only users).
- Server configuration update.
- Cluster creation.
- Backup frequency or retention control.

If your use case requires specific server parameters or one of these restricted operations, contact [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice) to discuss feasibility.
