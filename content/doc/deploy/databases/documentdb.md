---
type: docs
linkTitle: DocumentDB
title: DocumentDB, a document database on PostgreSQL
description: Store JSON documents in a dedicated PostgreSQL 17 or 18 add-on with DocumentDB, an open-source database compatible with a large part of the MongoDB API, its drivers, and its tools
keywords:
- documentdb
- document database
- json documents
- bson
- mongodb compatible
- mongosh
- vector search
- postgresql
---

[DocumentDB](https://documentdb.io/) is an open-source document database built on PostgreSQL, and governed by the Linux Foundation. It stores JSON documents as Binary JSON (BSON), and serves them through its gateway, a server next to PostgreSQL. This gateway supports a large part of the MongoDB API: applications use MongoDB drivers and tools, such as `mongosh`, to work with your documents.

On Clever Cloud, DocumentDB 1.2 is an option of dedicated PostgreSQL add-ons. PostgreSQL stores your documents, with the backups and monitoring of the add-on, and optional [encryption at rest](/doc/security/encryption-at-rest/). You can also query them in SQL.

Choose DocumentDB for data with a flexible schema, or for code written for a recent version of the MongoDB API. The gateway reports version 7.0 to clients, without all its [features](#limits). For applications that need MongoDB 4.0 itself, create a [MongoDB add-on](/doc/deploy/databases/mongodb/) instead.

> [!NOTE] New feature
> DocumentDB on PostgreSQL add-ons is a new feature. Share your feedback on [the community page](https://github.com/CleverCloud/Community/discussions/categories/add-ons).

## Create a DocumentDB database

Enable the `documentdb` option when you create a dedicated [PostgreSQL](/doc/deploy/databases/postgresql/) 17 or 18 add-on: you can't add it later, even with a migration. The DEV plan doesn't offer it. You can migrate a DocumentDB add-on from PostgreSQL 17 to 18, but not to another version.

The Console doesn't offer this option. Create the add-on with [Clever Tools](/doc/tools/cli/addons/), from a folder linked to your application:

```bash
clever addon create postgresql-addon my-documents --plan xxs_sml --addon-version 18 --option documentdb=true --link my-app
```

Replace `my-app` with the alias of your application. To also encrypt your documents at rest, add `--option encryption=true`.

Linking the add-on gives the application the variables of PostgreSQL, such as `POSTGRESQL_ADDON_URI`, and these ones for DocumentDB:

- `DOCUMENTDB_ADDON_HOST` and `DOCUMENTDB_ADDON_PORT`: the host and port of the gateway
- `DOCUMENTDB_ADDON_URI`: the connection URI, with the user, password, and default database

`DOCUMENTDB_ADDON_HOSTNAME` holds the same value as `DOCUMENTDB_ADDON_HOST`.

These variables appear once the gateway is ready, usually within a minute of the creation of the add-on. Wait until `clever env` lists them before you download the certificate or deploy: an application that starts without `DOCUMENTDB_ADDON_URI` can't connect to the gateway.

The gateway uses the user and password of PostgreSQL, and its default database bears the name of the PostgreSQL database. Switch to other databases with `use` in `mongosh`: each appears at its first write, and all of them live in this PostgreSQL database.

## Connect to DocumentDB

The gateway only accepts TLS connections, with a self-signed certificate for each add-on. `DOCUMENTDB_ADDON_URI` doesn't enable TLS: add the `tls=true` option, or clients time out, such as `mongosh` with a `MongoServerSelectionError`.

Save the certificate the server presents when you first connect. Give it to your client as a trusted certificate authority (CA): your client then rejects any other server that answers. This file holds no secret, so commit it with the code of your application. From the folder of your application, load the variables of the add-on in your shell, then download the certificate with OpenSSL:

```bash
eval "$(clever env -F shell)"
openssl s_client -connect "$DOCUMENTDB_ADDON_HOST:$DOCUMENTDB_ADDON_PORT" -servername "$DOCUMENTDB_ADDON_HOST" </dev/null 2>/dev/null | openssl x509 > documentdb-ca.pem
```

Connect with [`mongosh`](https://www.mongodb.com/docs/mongodb-shell/), and pass the certificate in the `tlsCAFile` option:

```bash
mongosh "$DOCUMENTDB_ADDON_URI?tls=true&tlsCAFile=documentdb-ca.pem"
```

The certificate is valid for ten years, but a [migration](/doc/develop/database-migration/) generates a new one. Clients that trust the former certificate can't connect anymore, even after Clever Cloud redeploys your applications. Right after the migration, download the certificate again, commit it, and deploy.

The `tlsAllowInvalidCertificates=true` option skips this check: the connection stays encrypted, but clients can't detect an impostor server.

### Connect from your application

Drivers take the same options as `mongosh`, and most of them accept `?tls=true&tlsCAFile=documentdb-ca.pem` at the end of the URI. These examples read the certificate at the root of the application, and show the package to install:

{{< tabs >}}

  {{< tab name="Go" icon="simple:go" >}}

  Add the [MongoDB driver for Go](https://www.mongodb.com/docs/drivers/go/current/) to your module:

  ```bash
  go get go.mongodb.org/mongo-driver/v2/mongo
  ```

  ```go {filename="main.go"}
  package main

  import (
      "context"
      "fmt"
      "log"
      "os"

      "go.mongodb.org/mongo-driver/v2/bson"
      "go.mongodb.org/mongo-driver/v2/mongo"
      "go.mongodb.org/mongo-driver/v2/mongo/options"
  )

  func main() {
      ctx := context.Background()
      uri := os.Getenv("DOCUMENTDB_ADDON_URI") + "?tls=true&tlsCAFile=documentdb-ca.pem"
      client, err := mongo.Connect(options.Client().ApplyURI(uri))
      if err != nil {
          log.Fatal(err)
      }
      defer client.Disconnect(ctx)

      // The default database bears the name of the PostgreSQL database
      books := client.Database(os.Getenv("POSTGRESQL_ADDON_DB")).Collection("books")
      if _, err := books.InsertOne(ctx, bson.M{"title": "Dune", "author": "Frank Herbert", "year": 1965}); err != nil {
          log.Fatal(err)
      }

      var results []bson.M
      cursor, err := books.Find(ctx, bson.M{"year": bson.M{"$lt": 1970}})
      if err != nil {
          log.Fatal(err)
      }
      if err := cursor.All(ctx, &results); err != nil {
          log.Fatal(err)
      }
      fmt.Println(results)
  }
  ```

  {{< /tab >}}

  {{< tab name="Java" icon="java" >}}

  Add the [MongoDB driver for Java](https://www.mongodb.com/docs/drivers/java/sync/current/) to your dependencies. It has no `tlsCAFile` option: load the certificate in an `SSLContext` instead.

  ```xml {filename="pom.xml"}
  <dependency>
    <groupId>org.mongodb</groupId>
    <artifactId>mongodb-driver-sync</artifactId>
    <version>5.17.0</version>
  </dependency>
  ```

  ```java {filename="Main.java"}
  import static com.mongodb.client.model.Filters.lt;

  import com.mongodb.ConnectionString;
  import com.mongodb.MongoClientSettings;
  import com.mongodb.client.MongoClients;
  import java.io.FileInputStream;
  import java.security.KeyStore;
  import java.security.cert.CertificateFactory;
  import javax.net.ssl.SSLContext;
  import javax.net.ssl.TrustManagerFactory;
  import org.bson.Document;

  public class Main {
      public static void main(String[] args) throws Exception {
          // Trust the certificate of the gateway
          KeyStore trustStore = KeyStore.getInstance(KeyStore.getDefaultType());
          trustStore.load(null, null);
          try (FileInputStream pem = new FileInputStream("documentdb-ca.pem")) {
              trustStore.setCertificateEntry("documentdb", CertificateFactory.getInstance("X.509").generateCertificate(pem));
          }
          TrustManagerFactory trust = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
          trust.init(trustStore);
          SSLContext sslContext = SSLContext.getInstance("TLS");
          sslContext.init(null, trust.getTrustManagers(), null);

          ConnectionString uri = new ConnectionString(System.getenv("DOCUMENTDB_ADDON_URI"));
          MongoClientSettings settings = MongoClientSettings.builder()
                  .applyConnectionString(uri)
                  .applyToSslSettings(ssl -> ssl.enabled(true).context(sslContext))
                  .build();

          try (var client = MongoClients.create(settings)) {
              var books = client.getDatabase(uri.getDatabase()).getCollection("books");
              books.insertOne(new Document("title", "Dune").append("author", "Frank Herbert").append("year", 1965));
              books.find(lt("year", 1970)).forEach(book -> System.out.println(book.toJson()));
          }
      }
  }
  ```

  {{< /tab >}}

  {{< tab name="Node.js" icon="simple:nodedotjs" >}}

  Install the [MongoDB driver for Node.js](https://www.mongodb.com/docs/drivers/node/current/):

  ```bash
  npm install mongodb
  ```

  ```javascript {filename="index.mjs"}
  import { MongoClient } from 'mongodb';

  const client = new MongoClient(process.env.DOCUMENTDB_ADDON_URI, {
    tls: true,
    tlsCAFile: 'documentdb-ca.pem',
  });

  const books = client.db().collection('books');
  await books.insertOne({ title: 'Dune', author: 'Frank Herbert', year: 1965 });
  console.log(await books.find({ year: { $lt: 1970 } }).toArray());
  await client.close();
  ```

  {{< /tab >}}

  {{< tab name="Python" icon="simple:python" >}}

  Add [PyMongo](https://pymongo.readthedocs.io/), the MongoDB driver for Python, to the dependencies of your application:

  ```text {filename="requirements.txt"}
  pymongo
  ```

  ```python {filename="main.py"}
  import os

  from pymongo import MongoClient

  client = MongoClient(
      os.environ["DOCUMENTDB_ADDON_URI"],
      tls=True,
      tlsCAFile="documentdb-ca.pem",
  )

  books = client.get_default_database().books
  books.insert_one({"title": "Dune", "author": "Frank Herbert", "year": 1965})
  print(list(books.find({"year": {"$lt": 1970}})))
  client.close()
  ```

  {{< /tab >}}

{{< /tabs >}}

## Store and query documents

DocumentDB runs the operations most applications rely on: inserts, queries, updates, deletes, bulk writes, and multi-document transactions. Its aggregation pipeline offers stages such as `$group`, `$unwind`, `$lookup`, `$facet`, `$graphLookup`, `$merge`, and `$out`. It also supports views, and the validation of the documents of a collection against a JSON schema.

Index fields with single-field, compound, unique, wildcard, or time-to-live (TTL) indexes. Text indexes enable full-text search with `$text`, and `2dsphere` indexes enable geographic queries with `$near`. The [reference](https://documentdb.io/docs/reference/) of DocumentDB lists its commands, operators, and stages.

### Search vectors

DocumentDB finds the documents with the closest vector embeddings, with Hierarchical Navigable Small World (HNSW) or inverted file (IVF) indexes. In `mongosh`, store documents with an `embedding` field, create a `cosmosSearch` index, then query it with `$vectorSearch`:

```javascript
db.books.insertMany([
  { title: 'Dune', embedding: [0.1, 0.2, 0.3] },
  { title: 'Hyperion', embedding: [0.9, 0.8, 0.1] },
  { title: 'Foundation', embedding: [0.2, 0.1, 0.4] },
]);

db.runCommand({
  createIndexes: 'books',
  indexes: [{
    name: 'embedding_hnsw',
    key: { embedding: 'cosmosSearch' },
    cosmosSearchOptions: { kind: 'vector-hnsw', similarity: 'COS', dimensions: 3 },
  }],
});

db.books.aggregate([
  { $vectorSearch: { queryVector: [0.9, 0.8, 0.1], path: 'embedding', limit: 2, numCandidates: 10 } },
  { $project: { title: 1, score: { $meta: 'searchScore' } } },
]);
```

The [`$vectorSearch` reference](https://documentdb.io/docs/reference/operators/aggregation/$vectorsearch/) describes the similarity measures, the options of each index type, and the filters.

### Query documents in SQL

DocumentDB stores each collection in tables of the PostgreSQL database. Connect to it with `psql` and `POSTGRESQL_ADDON_URI` to read your documents in SQL, such as to export them in Extended JSON, which keeps the BSON types:

```bash
psql "$POSTGRESQL_ADDON_URI" -c "SELECT documentdb_core.bson_to_json_string(document) FROM documentdb_api.collection('$POSTGRESQL_ADDON_DB', 'books')"
```

The [PostgreSQL API](https://documentdb.io/docs/postgres-api/functions/) of DocumentDB describes the `documentdb_api` functions, which also write documents, such as `insert_one`.

## Back up your documents

Your documents live in the PostgreSQL database of the add-on, so its [daily backups](/doc/deploy/databases/postgresql/#database-daily-backup-and-retention) include them, with your other tables. You can also export them with `pg_dump`. Use it and `pg_restore` in a version at least as recent as PostgreSQL on the add-on, such as 18 for PostgreSQL 18.

Load the variables of the add-on, with its ID, then select the DocumentDB extension and the schema of its collections:

```bash
eval "$(clever addon env addon_7d1e5b0a-3c92-4f68-8a17-5e0b9d4c2f36 -F shell)"
pg_dump "$POSTGRESQL_ADDON_URI" --format=custom --no-comments --extension=documentdb --schema=documentdb_data --file="$HOME/documents.dump"
```

This file holds the documents of all your databases, with their indexes and views, but not your other PostgreSQL tables. To export everything, replace the last two filters with `--exclude-schema=cron`: `pg_dump` fails on this schema, which your user can't read.

### Restore your documents

Restore a daily backup or an export into a new DocumentDB add-on. In the former one, documents still present conflict with the file, and lost ones don't come back. Create it with the plan, the PostgreSQL version, and the options of the former one, such as `--option encryption=true`. Leave out the `--link` option, so that no application writes to it before the restore:

```bash
clever addon create postgresql-addon my-documents-restored --plan xxs_sml --addon-version 18 --option documentdb=true
```

To restore a daily backup, download it with Clever Tools or from the Console:

{{< tabs >}}

  {{< tab name="Clever Tools" >}}

  List the backups of the former add-on, with its ID, then download the one you need, with its own ID:

  ```bash
  clever database backups addon_7d1e5b0a-3c92-4f68-8a17-5e0b9d4c2f36
  clever database backups download addon_7d1e5b0a-3c92-4f68-8a17-5e0b9d4c2f36 5c0e2f7a-9b41-4d38-8e6a-2f1b7c9d3e05 --output "$HOME/documents.dump"
  ```

  {{< /tab >}}

  {{< tab name="Console" >}}

  Open the former add-on in the [Console](https://console.clever-cloud.com), select **Backups**, download the one you need, and save it as `documents.dump` in your home folder.

  {{< /tab >}}

{{< /tabs >}}

Open a new shell, load the variables of the new add-on, with its ID, and check that the command shows the host of its gateway. An empty line means the gateway isn't ready yet: wait a minute, then load the variables again.

```bash
eval "$(clever addon env addon_2a4f8c1e-6b3d-4e7a-9f05-1c8d2e6b7a90 -F shell)"
echo "$DOCUMENTDB_ADDON_HOST"
```

Restore the schemas of your collections and catalog, then list their databases. If it fails, `--single-transaction` leaves the add-on unchanged:

```bash
pg_restore --no-privileges --single-transaction --schema=documentdb_data --schema=documentdb_api_catalog --dbname="$POSTGRESQL_ADDON_URI" "$HOME/documents.dump"
psql "$POSTGRESQL_ADDON_URI" -c "SELECT DISTINCT database_name FROM documentdb_api_catalog.collections"
```

Don't add the `--no-owner` option: your collections belong to a role of DocumentDB, which every add-on has. With this option, your documents would remain available, but Clever Cloud couldn't migrate the add-on anymore.

The default database bears the name of the PostgreSQL database, which differs between add-ons. Move its collections to the new name, or applications that use `DOCUMENTDB_ADDON_URI` find an empty database. Set `SOURCE_DB` to the former name, from the list:

```bash
SOURCE_DB="bqiegwlekwjcarq1tcap"
psql "$POSTGRESQL_ADDON_URI" -c "UPDATE documentdb_api_catalog.collections SET database_name = '$POSTGRESQL_ADDON_DB' WHERE database_name = '$SOURCE_DB'"
```

The answer gives the number of collections it moved, such as `UPDATE 11`: with `UPDATE 0`, check the former name.

A daily backup, like an export of everything, also holds your other tables, which belong to the user of the former add-on. Restore them with the `--no-owner` option, which gives them to the user of the new add-on, and the schema that holds them, such as `public`:

```bash
pg_restore --no-owner --no-privileges --single-transaction --schema=public --dbname="$POSTGRESQL_ADDON_URI" "$HOME/documents.dump"
```

Then, [unlink](/doc/manage/service-dependencies/) the former add-on from your application, link the new one, [download its certificate](#connect-to-documentdb), and deploy.

## Limits

The gateway answers `CommandNotSupported` or an unknown operator error for these features:

- Capped collections
- Change streams
- Collations
- `mapReduce` and `$where`
- Time series collections

To store time series, query PostgreSQL in SQL with the [TimescaleDB extension](/doc/deploy/databases/postgresql/#on-demand-extensions) instead.

A DocumentDB add-on runs on a single server, without a replica set or automatic failover. Don't set the `replicaSet` option, or a `secondary` read preference: clients then find no server to use, and fail with a `MongoServerSelectionError`.

The [replicas](/doc/deploy/databases/postgresql/#replication) of PostgreSQL only answer SQL queries. To handle more load, [migrate](/doc/develop/database-migration/) to a larger plan.

Your user has the `readWriteAnyDatabase` and `clusterAdmin` roles, but can't create other users. The [rights and permissions](/doc/deploy/databases/postgresql/#-rights-and-permissions) of PostgreSQL add-ons apply: for a restricted operation, contact [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice).

## Go Further

{{< cards >}}
  {{< card link="/developers/doc/deploy/databases/postgresql" title="PostgreSQL" subtitle="Plans, backups, replicas, and extensions of the add-on" icon="simple:postgresql" >}}
  {{< card link="/developers/doc/deploy/databases/mongodb" title="MongoDB" subtitle="Managed MongoDB 4.0 databases" icon="simple:mongodb" >}}
  {{< card link="https://documentdb.io/docs" title="DocumentDB documentation" subtitle="Commands, operators, and PostgreSQL API of DocumentDB" icon="book-open" >}}
{{< /cards >}}
