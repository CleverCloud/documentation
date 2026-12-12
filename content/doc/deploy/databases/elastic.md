---
type: docs
linkTitle: Elastic Stack
title: Elastic Stack
description: Create a managed Elasticsearch on Clever Cloud, with its Platinum features, for full-text search and log analysis, with Kibana and an APM server as options
keywords:
- elasticsearch
- elastic stack
- kibana
- search engine
- analytics
- data processing
aliases:
- /addons/elastic
- /doc/addons/elastic
- /doc/databases/elastic
- /doc/deploy/addon/elastic
- /doc/deploy/addon/elastic/elastic
- /doc/elastic
- /doc/elasticsearch
- /doc/elasticsearch-hosting
---

The Elastic Stack is Elasticsearch, Kibana, Beats, and Logstash (also known as the ELK Stack). Reliably and securely take data from any source, in any format, then search, analyze, and visualize it in real time. Find out more about it on [Elastic's website](https://www.elastic.co/elastic-stack).

Provisioning the Elastic Stack add-on on Clever Cloud gives you an **Elasticsearch Platinum instance**. Kibana and an APM server are optional services selected when you create the add-on.

> [!NOTE] ElasticSearch clustering service is in private alpha
> We are working on the Elasticsearch clustering service in Clever Cloud. For more information, contact the Product team directly at product AT clever.cloud.

## Versions

The current versions supported at add-on creation are the following:
{{< software_versions_shared_dedicated elastic>}}

## Elasticsearch

Elasticsearch is a distributed, RESTful search and analytics engine capable of addressing a growing number of use cases. As the heart of the Elastic Stack, it centrally stores your data so you can discover the expected and uncover the unexpected.

## Kibana

Kibana lets you visualize your Elasticsearch data and navigate the Elastic Stack so you can do anything from tracking query load to understanding the way requests flow through your apps.

It is available as an option selected when you create the Elastic Stack add-on. Clever Cloud manages its deployment and updates it within the selected Elasticsearch major version.

Learn more on [Kibana official documentation](https://www.elastic.co/guide/en/kibana/current/index.html).

### Authentication

Any member of the Clever Cloud organisation containing the Elastic add-on can log in to Kibana through the automatically configured SSO system. See [Use Kibana with an Elastic Stack add-on](/developers/guides/observability/kibana/) for the complete setup.

## Elastic APM

Elastic APM is an Application performance management tool chain based on the Elastic Stack. See exactly where your application is spending time so you can quickly fix issues and feel good about the code you push. To use it you must install an *APM agent* to your application. In some cases, you'll need to add a configuration file, or add it as a dependency in you application. You can find configuration files examples in [our public repository](https://github.com/CleverCloud/Elastic-APM-example-configuration-files).

Once both your application and APM server are running, you application with automatically send APM datas to the APM server which will send them to Elastic and once indexed they will be available in your Kibana dashboard (this process is really fast, you won't see it as a human).

Currently, APM agents are available in the following languages:

- [Go](https://www.elastic.co/guide/en/apm/agent/go/1.x/introduction.html)
- [Java](https://www.elastic.co/guide/en/apm/agent/java/1.x/intro.html)
- [Node.js](https://www.elastic.co/guide/en/apm/agent/nodejs/2.x/intro.html)
- [PHP](https://www.elastic.co/guide/en/apm/agent/php/current/index.html)
- [Python](https://www.elastic.co/guide/en/apm/agent/python/5.x/getting-started.html)
- [Ruby](https://www.elastic.co/guide/en/apm/agent/ruby/3.x/introduction.html)

It is available as an opt-in option of the Elastic add-on. It will be deployed and billed as a regular application. You can upscale/downscale/delete it at any time. This application will be updated by Clever Cloud on a regular basis.

The created application name follow the pattern *APM - addon_eb464a6d-ce5f-4780-b595-6772ebe33d06*. The provisioning of this application might take up a minute to show up in your organisation.

Learn more on [APM official documentation](https://www.elastic.co/guide/en/apm/get-started/current/components.html).

### How to setup APM

Any applications linked to the APM application will have the right credentials and APM endpoint automatically available as environment variables. In some cases these variables will be picked up automatically by the APM agent you are using in your application and everything will work automatically. But in some other cases you have to configure it yourself. See for instance the [Rails documentation](https://www.elastic.co/guide/en/apm/agent/ruby/3.x/getting-started-rails.html#getting-started-rails). The list of agents configuration can be found on Elastic's [documentation](https://www.elastic.co/guide/en/apm/agent/index.html).

### APM Server custom configuration

The APM server is deployed as an application. As such it's configured as an application. Its default pre run hook is set to:

`CC_PRE_RUN_HOOK="curl https://api.clever-cloud.com/v2/providers/es-addon/apm-server-setup/7 | sh"`

You can change the URL to point to your own custom configuration.

Here is a configuration example for RUM activation:

```bash {filename="es-apm-serverconfig.sh"}
#!/bin/bash -l

cat <<EOF >apm-server.yml
apm-server:
    host: "0.0.0.0:${PORT}"
    secret_token: "${ES_ADDON_APM_AUTH_TOKEN}"

output.elasticsearch:
    hosts: ["${ES_ADDON_HOST}:443"]
    protocol: "https"
    username: "${ES_ADDON_APM_USER}"
    password: "${ES_ADDON_APM_PASSWORD}"

path.home: "${APP_HOME}"

logging:
    to_syslog: true
    to_files: false

apm-server.rum.enabled: true
apm-server.rum.event_rate.limit: 300
apm-server.rum.event_rate.lru_size: 1000
apm-server.rum.allow_origins: ['*']
apm-server.rum.library_pattern: "node_modules|bower_components|~"
apm-server.rum.exclude_from_grouping: "^/webpack"
apm-server.rum.source_mapping.enabled: true
apm-server.rum.source_mapping.cache.expiration: 5m
apm-server.rum.source_mapping.index_pattern: "apm-*-sourcemap*"
```

### Kibana custom configuration

Kibana's native configuration is managed by Clever Cloud and is not exposed as an editable application file. You can manage dashboards, spaces, roles, users and most day-to-day settings through Kibana or the Elasticsearch API. For a custom authentication provider, domain name or native `kibana.yml` setting, contact [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice) to discuss your requirements.

### Java APM agent

You have multiple ways to use the APM agent. You can either add it in your dependencies and it should work out of the box or you can attach an agent to the JVM. If you prefer the last option, you have to define the following environment variable to attach the agent to the JVM: `CC_JAVA_APM_AGENT_ENABLE=true`.

The agent will list all JVMs on the system and attach to all of them, only once. If you know that your application will spawn multiple JVM processes (not threads) over time and you want the agent to also monitor those processes, you can add this environment variable: `CC_JAVA_APM_AGENT_CONTINUOUS=true`.

The agent will periodically scan for JVM processes and will attach to them if needed.

## Plugins

Elasticsearch managed by Clever Cloud comes with these plugins, you can activate at add-on creation:

| Plugin                  | Description                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------ |
| analysis-icu            | Adds extended Unicode support using the ICU libraries                                                              |
| analysis-kuromoji       | Advanced analysis of Japanese using the Kuromoji analyzer                                                          |
| analysis-nori           | Morphological analysis of Korean using the Lucene Nori analyzer                                                    |
| analysis-phonetic       | Analyzes tokens into their phonetic equivalent using Soundex, Metaphone, Caverphone, and other codecs              |
| analysis-smartcn        | An analyzer for Chinese or mixed Chinese-English text                                                              |
| analysis-stempel        | Provides high quality stemming for Polish                                                                          |
| analysis-ukrainian      | Provides stemming for Ukrainian                                                                                    |
| discovery-ec2           | Uses the AWS API to identify the addresses of seed hosts                                                           |
| discovery-azure-classic | Uses the Azure Classic API to identify the addresses of seed hosts                                                 |
| discovery-gce           | Uses the GCE API to identify the addresses of seed hosts                                                           |
| mapper-size             | Provides the `_size` metadata field which, when enabled, indexes the size in bytes of the original `_source` field |
| mapper-murmur3          | Allows hashes to be computed at index-time and stored in the index for later use with the cardinality aggregation  |
| mapper-annotated-text   | Provides the ability to index text that is a combination of free-text and special markup                           |

> [!NOTE] Plugins at creation only
> You can activate plugins only when you create the add-on, through the [API](/api) or the `--option` flag of [Clever Tools](/doc/tools/cli/addons/#create--rename--delete). Pass the option as a comma-separated list: `plugins=plugin1,plugin2`. To change the plugins of an existing add-on, contact the [support team](https://console.clever-cloud.com/ticket-center-choice).

## Backups

Your Elastic add-on backups are managed by Clever Cloud. When you provision the add-on, we automatically create a Cellar add-on instance named Backups. You will find it in your organisation. Backups are taken daily and are stored in this Cellar add-on instance. As such *additional credits will be consumed by your backups*.

Backups can be managed under the *Backup* tab of the elastic add-on. You can restore, delete or open it directly under Kibana if you opted-in.

> [!NOTE] Elasticsearch 6 backups
> Elasticsearch 6 doesn't delete backups automatically: clean them up from time to time.

## Create an index on Elasticsearch

When creating an Elasticsearch add-on, a single node is setup. By default we apply `cc_singlenode_template` that forces the amount of data replication to zero. This index template is only available for data streams.

If you are using a tool that requires native Elasticsearch indexes or are accessing them through the Elasticsearch API, you will need an index template. They can be created either using Kibana or the Elasticsearch API. For the latter, you can use a cURL request such as:

```sh
curl 'https://${ELASTIC_SEARCH_HOST}/_index_template/test/' -u ${ELASTIC_SEARCH_USER} -H 'Content-Type: application/json' -X PUT -d'
{
  "index_patterns" : ["${ELASTIC_INDEX_PATTERN}*"],
  "priority": 2,
  "template": {
    "settings" : {
        "number_of_shards" : 1,
        "number_of_replicas": 0
    }
  }
}
'
```

It's important here to set `number_of_replicas` to zero to avoid triggering cluster problems. The priority must be greater than 1, as the `cc_singlenode_template` template has a default priority of 1.

## 🔑 Rights and permissions

Elastic Stack add-ons are **managed services**. Clever Cloud configures and maintains their native configuration files. You can change most settings from Kibana or by API, but some native settings, such as adding an OAuth source to Kibana, aren't available directly. This ensures optimal performance and security.

Settings you can change include:

- Manage user permissions
- Set backup frequency
- Manage the lifecycle of backup indexes
- Configure the backup destination

If your use case requires changing a native configuration file or another unavailable setting, contact [Clever Cloud support](https://console.clever-cloud.com/ticket-center-choice) to discuss feasibility.

## Migrations and upgrades

When migrating or upgrading an Elasticsearch instance — especially when it's deployed as a cluster with multiple VMs and nodes — contact [our support team](https://console.clever-cloud.com/ticket-center-choice) beforehand to confirm feasibility and coordinate the operation without disruption.
