---
type: docs
linkTitle: Reference
title: Environment Variable Reference
description: Complete reference of environment variables available for applications, add-ons, and deployment configuration on Clever Cloud
keywords:
- environment-variables
- reference
- configuration
- applications
- add-ons
- deployment
aliases:
- /doc/develop/common-configuration/environment-variables/reference
- /doc/admin-console/environment-variables
- /doc/common-configuration/environment-variables/reference
- /doc/deploy/reference/reference-environment-variables
- /doc/env-variables
- /doc/environment-variables-reference
- /doc/get-help/reference-environment-variables
- /doc/reference/environment-variable-reference
- /doc/reference/environment-variables
- /doc/reference/reference-environment-variables
- /get-help/reference-environment-variables
- /admin-console/environment-variables
- /reference/reference-environment-variables
---

## Common to all applications

### Set by the deployment process

These are read-only variables that are generated for each scaler before they build and start your application.

| Name                                                                                                                                                                         | Description                                                                                                                                                                                  | Example value                                                       |
|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------------------------------------|
| [`INSTANCE_NUMBER`](/doc/manage/environment-variables/#what-is-the-instance_number-variable-used-for "What is the INSTANCE_NUMBER variable used for?")                       | Allows your application to differentiate each running node on the application level.                                                                                                         | 0, 1…                                                               |
| `INSTANCE_TYPE`                                                                                                                                                              | Whether this instance is a "build" instance or a "production" instance.                                                                                                                      | build, production                                                   |
| `INSTANCE_ID`                                                                                                                                                                | The ID of the current instance (scaler) of your application. It's unique for each instance of your application and changes every time you deploy it.                                         | 518c8d8f-e304-4310-81e0-9c4237d55645                                |
| `CC_PRETTY_INSTANCE_NAME`                                                                                                                                                    | The random generated string as instance pretty name using pokemon names.                                                                                                                     | Tiny rhyhorn                                                        |
| `APP_ID`                                                                                                                                                                     | The ID of your Clever Cloud application                                                                                                                                                      | app_649a93d1-6677-44bc-aca7-6f46107d6e02                            |
| `APP_HOME`                                                                                                                                                                   | The absolute path to your application folder                                                                                                                                                 | /home/bas/app_649a93d1-6677-44bc-aca7-6f46107d6e02                  |
| `CC_DEPLOYMENT_ID`                                                                                                                                                           | Internal id of current deployment                                                                                                                                                            | f7efaf04-1a63-45a1-8503-0de7c750ee48                                |
| `CC_COMMIT_ID`                                                                                                                                                               | The id of the commit that's currently running                                                                                                                                                | d88cd2ae1aaa91923ed2bd689d95d713b6f3f45f                            |
| `CC_REVERSE_PROXY_IPS`                                                                                                                                                       | A comma separated list of trusted IP addresses. You should only accept requests  coming from these IP addresses.                                                                             | x.y.z.z,x.y.z.z                                                     |
| `ELASTIC_APM_SERVICE_NAME`                                                                                                                                                   | Sets the name of your service/application in Elastic APM. Automatically defined when you have linked an Elastic APM service to your application. You can override it by defining it yourself | Your application's name conforming to Elastic APM naming convention |
| `CC_APP_NAME`                                                                                                                                                                | The customer defined application name                                                                                                                                                        | cloud-api-production                                                |
| `PORT`                                                                                                                                                                       | Port your application listens on. [Learn when to change it](/doc/manage/#listen-on-the-right-port)                                                                                           | 8080                                                                |

### Variables you can define

So you can alter the build&start process for your application.

| Name                                                                    | Description                                                                                                                            | Default value |
|-------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------|---------------|
| `CC_APP_FOLDER`                                                         | Folder in which the application is located, relative to the root of the Git repository. `APP_FOLDER` is its deprecated name            |               |
| `CC_DISABLE_JVM_AGENT`                                                  | Set to `true` to disable the JVM metrics agent                                                                                         |               |
| `CC_GIT_FULL_CLONE`                                                     | If set to `false`, the git repository is cloned with `--depth 1` to speed up the deployment                                            | true          |
| [`CC_DISABLE_GIT_SUBMODULES`](/doc/deploy/applications/#git-submodules) | Disable Git submodules initialization & synchronization                                                                                |               |
| `CC_PREVENT_LOGSCOLLECTION`                                             | Disable Vector service used to collect and send logs                                                                                   | `false`       |
| [`CC_HEALTH_CHECK_PATH`](/doc/manage/healthcheck)                       | Custom path to validate your application deployment                                                                                    |               |
| [`CC_SSH_PRIVATE_KEY`](/doc/manage/#private-ssh-key)                    | An SSH private key to set up for the user running your application                                                                     |               |
| `CC_SSH_PRIVATE_KEY_FILE`                                               | The name to use for the file containing the private ssh key                                                                            | id_ed25519    |
| `CC_WORKER_RESTART`                                                     | One of `always`, `on-failure` or `no`. Control whether workers need to be restarted when they exit. This setting controls all workers. | on-failure    |
| `CC_WORKER_RESTART_DELAY`                                               | Define a delay in seconds to restart the worker when they exit.                                                                        | 1             |
| [`CC_WORKER_COMMAND`](/doc/manage/workers)                              | Command to run in background as a worker process. You can run multiple workers.                                                        |               |

You can set some tools' version in any runtime (except Docker):

| Name              | Description                                                 |
| ----------------- | ----------------------------------------------------------- |
| `CC_HUGO_VERSION` | Set the Hugo version, for example `0.169`                   |
| `CC_NODE_VERSION` | Set Node.js version, for example `24`, `23.11` or `22.15.1` |

#### Control build and dependencies cache

| Name                                                                                                                                                                                                  | Description                                                                                                                                                                                                                                                                                    | Default value |
|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|---------------|
| `CC_CACHE_DEPENDENCIES`                                                                                                                                                                               | Enable caching of your build dependencies to speed up following builds.                                                                                                                                                                                                                        | false         |
| `CC_CACHE_DEPENDENCIES_EXTRA_PATHS`                                                                                                                                                                   | Add custom paths to the dependencies cache. Expected format: Colon-separated PATH-style string. Paths are considered relative to APP_HOME. One level of `../` is allowed. E.g. `../.cargo:lib:vendor` will select `/home/bas/.cargo`, `/home/bas/{app_id}/lib` and `/home/bas/{app_id}/vendor` |               |
| [`CC_DISABLE_BUILD_CACHE_UPLOAD`](/doc/manage/environment-variables/#settings-you-can-define-using-environment-variables "Settings you can define using environment variables")                       | Disable creation and upload of cache archive. Restarts won't be speeded up.                                                                                                                                                                                                                    | `false`       |
| [`CC_IGNORE_FROM_BUILDCACHE`](/doc/manage/environment-variables/#settings-you-can-define-using-environment-variables "Settings you can define using environment variables")                           | Allows to specify paths to ignore when the build cache archive is created.                                                                                                                                                                                                                     |               |
| [`IGNORE_FROM_BUILDCACHE`](/doc/manage/environment-variables/#settings-you-can-define-using-environment-variables "Settings you can define using environment variables")                              | (Deprecated) Allows to specify paths to ignore when the build cache archive is created.                                                                                                                                                                                                        |               |
| [`CC_OVERRIDE_BUILDCACHE`](/doc/manage/environment-variables/#settings-you-can-define-using-environment-variables "Settings you can define using environment variables")                              | Allows to specify paths that will be in the build cache. Only those files / directories will be cached                                                                                                                                                                                         |               |

#### Control the deployment's behavior

| Name                                                                  | Description                                                                                                                                                            | Default value |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `CC_RUN_COMMAND`                                                      | Custom command to run your application.                                                                                                                                |               |
| `CC_TASK`                                                             | If set to true, the deployer runs `CC_RUN_COMMAND` and terminates the instance after running the task. Trigger an execution using `git push` or starting your instance | false         |
| [`CC_TROUBLESHOOT`](/doc/find-help/troubleshooting "Troubleshooting") | Keep the instance available for up to one hour after a deployment failure, unless it fails too early. Some runtimes also add build diagnostics.                        | false         |

> [!NOTE] Docker
> `CC_RUN_COMMAND` has no effect on Docker. To run Docker, use `CMD` in your [Dockerfile](/doc/deploy/applications/docker/#mandatory-needs).

#### Deployment hooks

Use these to define [commands to run](/doc/manage/build-hooks) between various steps of the deployment. Docker applications only run `CC_RUN_SUCCEEDED_HOOK`.

| Name                                                                                                         | Description                                                                                                                                           |
|--------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------|
| [`CC_PRE_BUILD_HOOK`](/doc/manage/build-hooks/#pre-build "Pre build hook")                                   | Runs before the dependencies are installed, unless the deployment starts from the build cache. If it fails, the deployment fails.                     |
| [`CC_POST_BUILD_HOOK`](/doc/manage/build-hooks/#post-build "Post build hook")                                | Runs after the build, before the build cache is created, unless the deployment starts from the build cache. If it fails, the deployment fails.        |
| [`CC_PRE_RUN_HOOK`](/doc/manage/build-hooks/#pre-run "Pre run hook")                                         | Runs before the application starts, at each start of each instance. If it fails, the deployment fails.                                                |
| [`CC_RUN_FAILED_HOOK`](/doc/manage/build-hooks/#run-succeeded-and-run-failed "Run succeeded/failed hook")    | Runs once the deployment has failed. Its errors are logged, without changing the outcome.                                                             |
| [`CC_RUN_SUCCEEDED_HOOK`](/doc/manage/build-hooks/#run-succeeded-and-run-failed "Run succeeded/failed hook") | Runs once the application has started successfully, or once the command of a task has succeeded. Its errors are logged, without changing the outcome. |

#### Configure extra software

| Name                                                                                                                        | Description                                                                                                                                                                                                           | Default value              |
|-----------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|----------------------------|
| [`CC_CLAMAV`](/doc/security/clamav "Clamav")                                                                                | Start the clamav and clamav-freshclam services (the database is updated every 2 hours). WARNING: Clamscan consumes a lot of resources (~ 1GB of memory), make sure you have a scaler with enough memory to avoid OOM. | false                      |
| [`CC_CLAMAV_MAXQUEUE`](/doc/security/clamav "Clamav")                                                                       | Maximum number of queued items.                                                                                                                                                                                       | 100                        |
| [`CC_CLAMAV_MAXTHREADS`](/doc/security/clamav "Clamav")                                                                     | Maximum number of threads running at the same time.                                                                                                                                                                   | 10                         |
| [`CC_METRICS_PROMETHEUS_PASSWORD`](/doc/observability/metrics/#publish-your-own-metrics "Publish your own metrics")         | Define the password for the basic auth of the Prometheus endpoint                                                                                                                                                     |                            |
| [`CC_METRICS_PROMETHEUS_PATH`](/doc/observability/metrics/#publish-your-own-metrics "Publish your own metrics")             | Define the path on which the Prometheus endpoint is available                                                                                                                                                         | /metrics                   |
| [`CC_METRICS_PROMETHEUS_PORT`](/doc/observability/metrics/#publish-your-own-metrics "Publish your own metrics")             | Define the port on which the Prometheus endpoint is available                                                                                                                                                         | 9100                       |
| [`CC_METRICS_PROMETHEUS_RESPONSE_TIMEOUT`](/doc/observability/metrics/#publish-your-own-metrics "Publish your own metrics") | Define the timeout in seconds to collect the application metrics. This value **must** be below 60 seconds as data are collected every minutes                                                                         | 3                          |
| [`CC_METRICS_PROMETHEUS_USER`](/doc/observability/metrics/#publish-your-own-metrics "Publish your own metrics")             | Define the user for the basic auth of the Prometheus endpoint                                                                                                                                                         |                            |
| [`CC_REQUEST_FLOW`](/doc/manage/request-flow "Request Flow")                                                                | Comma-separated list of middleware to chain between the public port and your application (`block`, `custom`, `oauth2-proxy`, `otoroshi-challenge`, `redirectionio`, `varnish`). Special values: `disable`, `block`    |                            |
| [`CC_REQUEST_FLOW_CUSTOM`](/doc/manage/request-flow/#custom-middleware "Request Flow")                                      | Command starting a custom middleware, with the `@@LISTEN_PORT@@` and `@@FORWARD_PORT@@` placeholders                                                                                                                  |                            |
| [`CC_VARNISH_FILE`](/doc/manage/request-flow/varnish "Cache")                                                               | The path to the Varnish configuration file, relative to your application root                                                                                                                                         | `/clevercloud/varnish.vcl` |
| [`CC_VARNISH_STORAGE_SIZE`](/doc/manage/request-flow/varnish "Cache")                                                       | Configure the size of the Varnish cache.                                                                                                                                                                              | 1G                         |
| [`CC_WORKER_COMMAND`](/doc/manage/workers "Workers")                                                                        | Command to run in background as a worker process. You can run multiple workers.                                                                                                                                       |                            |
| [`OTOROSHI_CHALLENGE_SECRET`](/doc/manage/request-flow/otoroshi-challenge "Otoroshi challenge")                             | Secret shared with your Otoroshi gateway. Adds the Otoroshi challenge to the request flow                                                                                                                             |                            |

{{% include "shared/mise" %}}

| Name                | Description                                                     | Default value |
| ------------------- | --------------------------------------------------------------- | ------------- |
| `CC_DISABLE_MISE`   | Set to `true` to disable Mise                                   |               |
| `CC_MISE_FILE_PATH` | Path to the `mise.toml` file, relative to your application root | `mise.toml`   |

## Use Redirection.io as a proxy

[Redirection.io](https://redirection.io) can help reduce HTTP traffic issues on your website. It gives complete control over how HTTP requests are handled, which helps make it SEO-friendly. You can link any application to a Redirection.io project by setting the following environment variables. Port allocation is managed automatically by [Request Flow](/doc/manage/request-flow/).

| Name                             | Description                                                     | Default value |
| -------------------------------- | --------------------------------------------------------------- | ------------- |
| `CC_REDIRECTIONIO_PROJECT_KEY`   | The Redirection.io project key                                  |               |
| `CC_REDIRECTIONIO_INSTANCE_NAME` | The name of your application (optional)                         |               |

- [Learn more about Redirection.io](https://redirection.io/)

## Headscale/Tailscale support {#tailscale-support}

[Tailscale](/doc/manage/tailscale/) connects the instances of your application to your tailnet, or to a compatible control server such as Headscale.

| Name                      | Description                                                                         | Default value |
| ------------------------- | ----------------------------------------------------------------------------------- | ------------- |
| `TAILSCALE_ACCEPT_DNS`    | Set to `false` to keep the DNS settings of the instance, without MagicDNS           | `true`        |
| `TAILSCALE_ACCEPT_ROUTES` | Set to `true` to use the subnet routes other machines of the tailnet advertise      | `false`       |
| `TAILSCALE_AUTH_KEY`      | Reusable auth key that connects the instances to your tailnet                       |               |
| `TAILSCALE_LOGIN_SERVER`  | URL of another control server, such as Headscale                                    |               |

## Docker

[Docker Documentation](/doc/deploy/applications/docker)

| Name                          | Description                                                                           | Default value |
| ----------------------------- | ------------------------------------------------------------------------------------- | ------------- |
| `CC_DOCKERFILE`               | Path of the Dockerfile to build, relative to the project root or `CC_APP_FOLDER`      | `Dockerfile`  |
| `CC_DOCKER_BUILDX`            | Set to `false` to build with the legacy builder instead of Buildx                     | `true`        |
| `CC_DOCKER_EXPOSED_HTTP_PORT` | HTTP port of the container that receives the traffic of port `8080`                   | `8080`        |
| `CC_DOCKER_EXPOSED_TCP_PORT`  | TCP port of the container that receives the TCP redirection traffic                   | `4040`        |
| `CC_DOCKER_FIXED_CIDR_V6`     | IPv6 range of the Docker daemon in CIDR notation, such as `fd00::/80`, to enable IPv6 |               |
| `CC_DOCKER_LOGIN_PASSWORD`    | Password or access token to log in to the registry before the build                   |               |
| `CC_DOCKER_LOGIN_SERVER`      | Registry to log in to before the build                                                | Docker Hub    |
| `CC_DOCKER_LOGIN_USERNAME`    | Username to log in to the registry before the build                                   |               |
| `CC_MOUNT_DOCKER_SOCKET`      | Set to `true` to mount the Docker socket of the instance in the container             | `false`       |

## .NET

[.NET Documentation](/doc/deploy/applications/dotnet)

| Name                | Description                                                                                              | Default value |
| ------------------- | -------------------------------------------------------------------------------------------------------- | ------------- |
| `CC_DOTNET_PROFILE` | Override the build configuration settings in your project.                                               | Release       |
| `CC_DOTNET_PROJ`    | The name of your project file to use for the build, without the .csproj / .fsproj / .vbproj extension.   |               |
| `CC_DOTNET_TFM`     | Compiles for a specific framework. The framework must be defined in the project file. Example : `net5.0` |               |
| `CC_DOTNET_VERSION` | Choose the .NET Core version between `6.0`,`8.0`, `9.0`.                                                 | 8.0           |
| `CC_RUN_COMMAND`    | Custom command to run your application.                                                                  |               |

## Elixir

[Elixir Documentation](/doc/deploy/applications/elixir)

| Name                          | Description                                                                                                       | Default value |
|-------------------------------|-------------------------------------------------------------------------------------------------------------------|---------------|
| `CC_ELIXIR_VERSION`           | Choose the Elixir version among [those supported](/doc/deploy/applications/elixir/#elixir-and-erlangotp-versions) |               |
| `CC_MIX_BUILD_GOAL`           | The mix goal to build the application (default compile)                                                           |               |
| `CC_PHOENIX_ASSETS_DIR`       | Folder in which your Phoenix assets are located.                                                                  |               |
| `CC_PHOENIX_DIGEST_GOAL`      | Phoenix digest goal.                                                                                              | phx.digest    |
| `CC_PHOENIX_RUN_ECTO_MIGRATE` | Whether to run 'mix ecto.migrate' or not.                                                                         | true          |
| `CC_PHOENIX_SERVER_GOAL`      | Phoenix server goal.                                                                                              | phx.server    |
| `CC_RUN_COMMAND`              | Custom command to run your application. Replaces the default behavior.                                            |               |

## FrankenPHP

[FrankenPHP Documentation](/doc/deploy/applications/frankenphp)

| Name                      | Description                                                                                                   | Default value                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `CC_FRANKENPHP_PORT`      | The port on which FrankenPHP listens for HTTP requests                                                        | `8080`                                        |
| `CC_FRANKENPHP_WORKER`    | Path to the worker script, relative to the root of your project (e.g. `/worker/script.php`)                   |                                               |
| `CC_PHP_COMPOSER_FLAGS`   | Base flags of `composer install`. Clever Cloud adds `--no-dev`, unless `CC_PHP_DEV_DEPENDENCIES` is `install` | `--no-interaction --no-progress --no-scripts` |
| `CC_PHP_DEV_DEPENDENCIES` | Set to `install` to install PHP development dependencies during build                                         |                                               |
| `CC_WEBROOT`              | Path to the web content to serve, relative to the root of your application                                    | `/`                                           |

## Go

[Go Documentation](/doc/deploy/applications/golang)

| Name                                                                         | Description                                                                                                      |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [`CC_GO_BINARY`](/doc/deploy/applications/golang/#build-with-a-makefile)     | Path of the binary that your Makefile builds, from the folder of your project                                    |
| `CC_GO_BUILD_TOOL`                                                           | Build method: `gomod` or `makefile`. The legacy `gobuild` and `goget` values remain                              |
| [`CC_GO_PKG`](/doc/deploy/applications/golang/#build-another-package)        | Path of the `main` package to build, such as `./cmd/server`. Defaults to the module of `go.mod`, or to `main.go` |
| `CC_GO_RUNDIR`                                                               | Folder of `$GOPATH/src` where Clever Cloud places and runs the application, for legacy projects                  |
| `CC_RUN_COMMAND`                                                             | Custom command to run your application                                                                           |

## Haskell

[Haskell Documentation](/doc/deploy/applications/haskell)

| Name                                                                                                                       | Description                                                                                     |
|----------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------|
| [`CC_HASKELL_STACK_TARGET`](/doc/deploy/applications/haskell/#build-a-single-package "Build a single package")             | Specify Stack package target.                                                                   |
| `CC_HASKELL_STACK_SETUP_COMMAND`                                                                                           | Only use this variable to override the default `setup` Stack step command                       |
| `CC_HASKELL_STACK_INSTALL_COMMAND`                                                                                         | Only use this variable to override the default `install` Stack step command                     |
| `CC_HASKELL_STACK_INSTALL_DEPENDENCIES_COMMAND`                                                                            | Only use this variable to override the default `install --only-dependencies` Stack step command |
| `CC_RUN_COMMAND`                                                                                                           | Custom command to run your application.                                                         |

## Java / Scala

- [Java Documentation](/doc/deploy/applications/java)
- [Scala Documentation](/doc/deploy/applications/scala)

| Name                       | Description                                                                                                    | Default value |
| -------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------- |
| `CC_DISABLE_MAX_METASPACE` | Allows to disable the Java option `-XX:MaxMetaspaceSize`                                                       |               |
| `CC_EXTRA_JAVA_ARGS`       | Define extra arguments to pass to `java` for JAR                                                               |               |
| `CC_GRADLE_BUILD_GOAL`     | Define which Gradle tasks to run during build. Alias: `GRADLE_BUILD_GOAL`                                      | `assemble`    |
| `CC_GRADLE_DEPLOY_GOAL`    | Define which Gradle tasks run your application. Alias: `GRADLE_DEPLOY_GOAL`                                    |               |
| `CC_GRADLE_VERSION`        | Choose the major version of Gradle, `8` or `9`, for a project without the Gradle Wrapper                       |               |
| `CC_JAR_ARGS`              | Define arguments to pass to the launched JAR                                                                   |               |
| `CC_JAR_PATH`              | Define the path to your JAR                                                                                    |               |
| `CC_JAVA_VERSION`          | Choose the version of Java, or `graalvm-ce` and `graalvm-ce-25` for GraalVM                                    | 21            |
| `CC_MAVEN_BUILD_GOAL`      | Define which Maven goals to run during build                                                                   | `package`     |
| `CC_MAVEN_DEPLOY_GOAL`     | Define which Maven goals run your application. Alias: `MAVEN_DEPLOY_GOAL`                                      |               |
| `CC_MAVEN_PROFILES`        | Define which Maven profile to use during default build                                                         |               |
| `CC_PLAY1_VERSION`         | Define which Play! 1 version to use, from `1.7` to `1.11`. Alias: `PLAY1_VERSION`                              | `1.7`         |
| `CC_RUN_COMMAND`           | Custom command to run your application. Replaces the default behavior                                          |               |
| `CC_SBT_BUILD_GOAL`        | Define which sbt goals to run during build                                                                     | `stage`       |
| `CC_SBT_DEPLOY_ARGS`       | Define arguments to pass to the sbt-native-packager binary at startup. Alias: `SBT_DEPLOY_GOAL`                |               |
| `CC_SBT_TARGET_BIN`        | Define the script to run from the `CC_SBT_TARGET_DIR`. Set it when several scripts exist                       |               |
| `CC_SBT_TARGET_DIR`        | Define the folder the `target` dir is in. `/target/universal/stage/bin` is concatenated to the given directory | `.`           |
| `NUDGE_APPID`              |                                                                                                                |               |

## Linux

[Linux Documentation](/doc/deploy/applications/linux)

| Name               | Description                                                                                                  | Default value |
| ------------------ | ------------------------------------------------------------------------------------------------------------ | ------------- |
| `CC_BUILD_COMMAND` | The command to run during the build phase                                                                    |               |
| `CC_MAKEFILE`      | Makefile to use for the `build` and `run` targets, looked up before `GNUmakefile`, `Makefile` and `makefile` |               |
| `CC_RUN_COMMAND`   | The command that starts the application                                                                      |               |

Use Linux runtime with [Mise package manager](#install-tools-with-mise-package-manager) to install your dependencies easily

## Node.js

[Node.js Documentation](/doc/deploy/applications/nodejs)

| Name                                                                    | Description                                                                                              | Default value      |
|-------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------|--------------------|
| [`CC_NODE_VERSION`](/doc/deploy/applications/nodejs#set-nodejs-version) | Set Node.js version, for example `24`, `23.11` or `22.15.1`                                              |                    |
| `CC_NODE_DEV_DEPENDENCIES`                                              | Control if development dependencies are installed or not. Values are either `install` or `ignore`        | `ignore`           |
| `CC_RUN_COMMAND`                                                        | Define a custom command. Example for Meteor: `node .build/bundle/main.js <options>`                      |                    |
| `CC_NODE_BUILD_TOOL`                                                    | Choose your build tool between bun, npm, npm-ci, pnpm, yarn, yarn2, yarn-berry and custom                | npm                |
| `CC_CUSTOM_BUILD_TOOL`                                                  | A custom command to run (with `CC_NODE_BUILD_TOOL` set to `custom`)                                      |                    |
| `CC_NPM_REGISTRY`                                                       | The host of your private repository, available values: `github` or the registry host.                    | registry.npmjs.org |
| `CC_NPM_BASIC_AUTH`                                                     | Private repository credentials, in the form `user:password`. You can't use this if `NPM_TOKEN` is set    |                    |
| `NPM_TOKEN`                                                             | Private repository token                                                                                 |                    |

## PHP

[PHP Documentation](/doc/deploy/applications/php)

| Name                                                                                                                                                                 | Description                                                                                                                                                                                                                         | Default value                                                    |
|----------------------------------------------------------------------------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|------------------------------------------------------------------|
| `CC_COMPOSER_VERSION`                                                                                                                                                | Choose your composer version between `2` or `lts`                                                                                                                                                                                   | 2                                                                |
| [`CC_CONFIGURATION_PM_MAX_CHILDREN`](/doc/deploy/applications/php/#memory-limit)                                                                                     | Set the number of PHP-FPM workers. On XS and larger flavors, increasing it can lower the automatically calculated memory limit. Nano always uses six workers                                                                        | Depends on the scaler size                                       |
| [`CC_CGI_IMPLEMENTATION`](/doc/deploy/applications/php/apache/#change-the-fastcgi-module)                                                                            | Choose the Apache FastCGI module between `fastcgi` and `proxy_fcgi`                                                                                                                                                                 | proxy_fcgi                                                       |
| `CC_HTTP_BASIC_AUTH`                                                                                                                                                 | Restrict HTTP access to your application. Example: `login:password`. You can define multiple credentials using additional `CC_HTTP_BASIC_AUTH_n` (where `n` is a number) environment variables.                                     |                                                                  |
| `CC_APACHE_HEADERS_SIZE`                                                                                                                                             | Set the maximum size of the headers in Apache, between `8` and `256`. Effective value depends on deployment region. [Ask for a dedicated load balancer](https://console.clever-cloud.com/ticket-center-choice) for a specific value | 8                                                                |
| `CC_MTA_AUTH_PASSWORD`                                                                                                                                               | Password to authenticate to the SMTP server                                                                                                                                                                                         |                                                                  |
| `CC_MTA_AUTH_USER`                                                                                                                                                   | User to authenticate to the SMTP server                                                                                                                                                                                             |                                                                  |
| `CC_MTA_SERVER_AUTH_METHOD`                                                                                                                                          | Enable or disable authentication to the SMTP server                                                                                                                                                                                 | on                                                               |
| `CC_MTA_SERVER_HOST`                                                                                                                                                 | Host of the SMTP server                                                                                                                                                                                                             |                                                                  |
| `CC_MTA_SERVER_PORT`                                                                                                                                                 | Port of the SMTP server                                                                                                                                                                                                             | 465                                                              |
| `CC_MTA_SERVER_STARTTLS`                                                                                                                                             | Use STARTTLS when connecting to the SMTP server, with `CC_MTA_SERVER_USE_TLS` set to true                                                                                                                                           | false                                                            |
| `CC_MTA_SERVER_USE_TLS`                                                                                                                                              | Enable or disable TLS when connecting to the SMTP server                                                                                                                                                                            | true on port 465, false otherwise                                |
| `CC_OPCACHE_INTERNED_STRINGS_BUFFER`                                                                                                                                 | The amount of memory used to store interned strings, in megabytes.                                                                                                                                                                  | Default 4 (PHP5), 8 (PHP7)                                       |
| `CC_OPCACHE_MAX_ACCELERATED_FILES`                                                                                                                                   | Maximum number of files handled by opcache.                                                                                                                                                                                         | Default depends on the scaler size                               |
| `CC_OPCACHE_MEMORY`                                                                                                                                                  | Set the shared opcache memory size                                                                                                                                                                                                  | Default is about 1/8 of the RAM                                  |
| `CC_OPCACHE_PRELOAD`                                                                                                                                                 | The path of the PHP preload file (PHP version 7.4 or higher).                                                                                                                                                                       |                                                                  |
| [`CC_PHP_ASYNC_APP_BUCKET`](/doc/deploy/applications/php/sessions-emails/#configure-or-disable-the-session-fs-bucket "Configure or disable the session FS Bucket")   | Mount the app FS Bucket in the `async` mode. Set to `false` to mount it in the `sync` mode                                                                                                                                          | `true`                                                           |
| [`CC_PHP_DEV_DEPENDENCIES`](/doc/deploy/applications/php/composer/#development-dependencies "Development dependencies")                                              | Set to `install` to include dev dependencies; unset or set to `skip` to exclude them                                                                                                                                                |                                                                  |
| [`CC_PHP_DISABLE_APP_BUCKET`](/doc/deploy/applications/php/sessions-emails/#configure-or-disable-the-session-fs-bucket "Configure or disable the session FS Bucket") | Disable entirely the app FS Bucket. Values are either `true`, `yes` or `disable`                                                                                                                                                    |                                                                  |
| `CC_PHP_VERSION`                                                                                                                                                     | Choose your PHP version among [those supported](/doc/deploy/applications/php/#php-version)                                                                                                                                          | 8.5                                                              |
| `CC_REALPATH_CACHE_TTL`                                                                                                                                              | Time-to-live of the entries of the realpath cache of PHP, in seconds                                                                                                                                                                | 120                                                              |
| `CC_WEBROOT`                                                                                                                                                         | Define the `DocumentRoot` of your project                                                                                                                                                                                           | `.`                                                              |
| `ENABLE_ELASTIC_APM_AGENT`                                                                                                                                           | Elastic APM Agent for PHP                                                                                                                                                                                                           | `true` if `ELASTIC_APM_SERVER_URL` is defined, `false` otherwise |
| `ENABLE_GRPC`                                                                                                                                                        | Enable the use of gRPC module                                                                                                                                                                                                       | false                                                            |
| `ENABLE_PDFLIB`                                                                                                                                                      | Enable the use of PDFlib module                                                                                                                                                                                                     | false                                                            |
| `HTTP_TIMEOUT`                                                                                                                                                       | Define a custom HTTP timeout                                                                                                                                                                                                        | 180                                                              |
| `MAX_INPUT_VARS`                                                                                                                                                     |                                                                                                                                                                                                                                     |                                                                  |
| [`MEMORY_LIMIT`](/doc/deploy/applications/php/#memory-limit)                                                                                                         | Set the maximum memory each PHP script can allocate, as a positive integer interpreted in MiB without a unit suffix                                                                                                                 | Depends on the scaler size                                       |
| [`SESSION_TYPE`](/doc/deploy/applications/php/sessions-emails/#use-materia-kv-or-redis-to-store-php-sessions "Use Materia KV or Redis to store PHP sessions")        | Choose `redis` to use it as session store                                                                                                                                                                                           |                                                                  |
| `SOCKSIFY_EVERYTHING`                                                                                                                                                |                                                                                                                                                                                                                                     |                                                                  |
| `SQREEN_API_APP_NAME`                                                                                                                                                | The name of your sqreen application.                                                                                                                                                                                                |                                                                  |
| `SQREEN_API_TOKEN`                                                                                                                                                   | organisation token.                                                                                                                                                                                                                 |                                                                  |

## Python

[Python Documentation](/doc/deploy/applications/python)

| Name                                                                                                                              | Description                                                                                                                                                                                                  | Default value                                                                                                      |
|-----------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| `CC_HTTP_BASIC_AUTH`                                                                                                              | Restrict HTTP access to your application. Example: `login:password`. You can define multiple credentials using additional `CC_HTTP_BASIC_AUTH_n` (where `n` is a number) environment variables.              |                                                                                                                    |
| [`CC_NGINX_PROXY_BUFFERS`](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_buffers "Nginx documentation")         | Sets the number and size of the buffers used for reading a response from the proxied server, for a single connection.                                                                                        |                                                                                                                    |
| [`CC_NGINX_PROXY_BUFFER_SIZE`](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_buffer_size "Nginx documentation") | Sets the size of the buffer used for reading the first part of the response received from the proxied server.                                                                                                |                                                                                                                    |
| `CC_PIP_REQUIREMENTS_FILE`                                                                                                        | Allows you to define a custom requirements.txt file                                                                                                                                                          | requirements.txt                                                                                                   |
| `CC_PYTHON_BACKEND`                                                                                                               | Choose the Python backend to use between daphne, gunicorn, uvicorn and uwsgi                                                                                                                                 | uwsgi                                                                                                              |
| `CC_PYTHON_CELERY_LOGFILE`                                                                                                        | Relative path to your Celery logfile: /path/to/logdir                                                                                                                                                        |                                                                                                                    |
| `CC_PYTHON_CELERY_MODULE`                                                                                                         | Specify the Celery module you want to start                                                                                                                                                                  |                                                                                                                    |
| `CC_PYTHON_CELERY_USE_BEAT`                                                                                                       | Set to "true" to activate Beat support                                                                                                                                                                       |                                                                                                                    |
| [`CC_PYTHON_MANAGE_TASKS`](/doc/deploy/applications/python/pip/#django-tasks)                                                     | Comma-separated list of Django manage tasks                                                                                                                                                                  |                                                                                                                    |
| `CC_PYTHON_MODULE`                                                                                                                | Select which module you want to start with the path to the folder containing the app object. For example, a module called **server.py** in a folder called **/app** would be used here as **app.server:app** |                                                                                                                    |
| `CC_PYTHON_SETUP_PY_GOAL`                                                                                                         | Custom setup goal to be launch after requirements.txt have been installed                                                                                                                                    |                                                                                                                    |
| `CC_PYTHON_USE_GEVENT`                                                                                                            | Set to true to enable Gevent                                                                                                                                                                                 |                                                                                                                    |
| `CC_PYTHON_VERSION`                                                                                                               | Choose the Python version among [those supported](/doc/deploy/applications/python/#python-version)                                                                                                           | 3                                                                                                                  |
| [`CC_UWSGI_ASYNC`](/doc/deploy/applications/python/pip/#server-settings)                                                          | Number of cores to use for uWSGI asynchronous/non-blocking modes                                                                                                                                             |                                                                                                                    |
| `CC_UWSGI_ASYNC_ENGINE`                                                                                                           | Select the asynchronous engine for uWSGI (optional)                                                                                                                                                          |                                                                                                                    |
| `CC_UWSGI_HARAKIRI`                                                                                                               | Timeout (in seconds) after which an unresponding process is killed                                                                                                                                           | 180                                                                                                                |
| `CC_UWSGI_INTERCEPT_ERRORS`                                                                                                       | Set to `true` or `intercept` to let Nginx intercept uWSGI error responses                                                                                                                                    |                                                                                                                    |
| `CC_UWSGI_WORKERS`                                                                                                                | Number of uWSGI or Gunicorn workers, also the Gunicorn thread count. (Default: automatically setup with the scaler size)                                                                                     |                                                                                                                    |
| `ENABLE_GZIP_COMPRESSION`                                                                                                         | Set to `true` to gzip-compress through Nginx                                                                                                                                                                 |                                                                                                                    |
| `GZIP_TYPES`                                                                                                                      | Set the mime types to compress.                                                                                                                                                                              | text/plain text/css text/xml text/javascript application/json application/xml application/javascript image/svg+xml |
| `NGINX_READ_TIMEOUT`                                                                                                              | Read timeout in seconds                                                                                                                                                                                      | 300                                                                                                                |
| `STATIC_FILES_PATH`                                                                                                               | Relative path to where your static files are stored: path/to/static                                                                                                                                          |                                                                                                                    |
| [`STATIC_URL_PREFIX`](/doc/deploy/applications/python/pip/#static-files)                                                          | The URL path under which you want to serve static file, usually /public                                                                                                                                      |                                                                                                                    |

When your Python application doesn't use uv nor one of the supported backends, with `CC_RUN_COMMAND` for example, it must listen on port `9000`, not `8080`. If it reads `PORT`, set `PORT=9000`.

## Ruby

- [Ruby Guide](/guides/frameworks/ruby-rack)
- [Ruby Documentation](/doc/deploy/applications/ruby)

| Name                                                                                             | Description                                                                                                                                                                                                                                | Default value                                                                                                      |
|--------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------|
| [`CC_ENABLE_SIDEKIQ`](/doc/deploy/applications/ruby/#sidekiq)                                    | Enable Sidekiq background process                                                                                                                                                                                                          | false                                                                                                              |
| `CC_HTTP_BASIC_AUTH`                                                                             | Restrict HTTP access to your application. Example: `login:password`. You can define multiple credentials using additional `CC_HTTP_BASIC_AUTH_n` (where `n` is a number) environment variables.                                            |                                                                                                                    |
| `CC_NGINX_PROXY_BUFFERS`                                                                         | Sets the number and size of the buffers used for reading a response from the proxied server, for a single connection. [Nginx documentation](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_buffers "Nginx documentation") |                                                                                                                    |
| `CC_NGINX_PROXY_BUFFER_SIZE`                                                                     | Sets the size of the buffer used for reading the first part of the response received from the proxied server. [Nginx documentation](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_buffer_size "Nginx documentation")     |                                                                                                                    |
| `CC_RACKUP_SERVER`                                                                               | The server that serves the Ruby application. Only `puma` is supported                                                                                                                                                                      | puma                                                                                                               |
| [`CC_RAKEGOALS`](/doc/deploy/applications/ruby/#run-rake-tasks-during-the-build)                 | A list of comma-separated rake goals to execute, such as db:migrate, assets:precompile                                                                                                                                                     |                                                                                                                    |
| [`CC_RAKEGOALS_SINGLE_INSTANCE`](/doc/deploy/applications/ruby/#run-rake-tasks-during-the-build) | Run the Rake goals on the first instance only                                                                                                                                                                                              | false                                                                                                              |
| [`CC_RUBY_PATCH`](/doc/deploy/applications/ruby/#versions-built-on-demand)                       | Path of a patch file to apply to the Ruby that Clever Cloud compiles, in the format of `patch -p1` or Git. Add `_0`, `_1`, and so on to set several                                                                                        |                                                                                                                    |
| [`CC_RUBY_VERSION`](/doc/deploy/applications/ruby/#ruby-version)                                 | Choose the Ruby version to use, or set it in your `Gemfile`                                                                                                                                                                                | 4.0                                                                                                                |
| `CC_SIDEKIQ_FILES`                                                                               | Specify a list of Sidekiq configuration files e.g. "./config/sidekiq_1.yml,./config/sidekiq_2.yml"                                                                                                                                         |                                                                                                                    |
| `ENABLE_GZIP_COMPRESSION`                                                                        | Set to `true` to gzip-compress through Nginx                                                                                                                                                                                               |                                                                                                                    |
| `GZIP_TYPES`                                                                                     | Set the mime types to compress.                                                                                                                                                                                                            | text/plain text/css text/xml text/javascript application/json application/xml application/javascript image/svg+xml |
| `NGINX_READ_TIMEOUT`                                                                             | Read timeout in seconds                                                                                                                                                                                                                    | 300                                                                                                                |
| `RACK_ENV`                                                                                       |                                                                                                                                                                                                                                            |                                                                                                                    |
| `RAILS_ENV`                                                                                      |                                                                                                                                                                                                                                            |                                                                                                                    |
| `STATIC_FILES_PATH`                                                                              | Relative path to where your static files are stored: path/to/static                                                                                                                                                                        |                                                                                                                    |
| [`STATIC_URL_PREFIX`](/doc/deploy/applications/ruby/#manage-your-static-files-and-assets)        | The URL path under which you want to serve static file, usually /public                                                                                                                                                                    |                                                                                                                    |

## Rust

[Rust Documentation](/doc/deploy/applications/rust)

| Name                | Description                                                                                                                                       | Default value |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `CC_RUSTUP_CHANNEL` | Rust toolchain to use: `stable`, `beta`, `nightly`, a version such as `1.88.0`, or a dated nightly. A `rust-toolchain.toml` file takes precedence | `stable`      |
| `CC_RUST_BIN`       | Name of the binary to start, takes precedence over `default-run` in `Cargo.toml`                                                                  |               |
| `CC_RUST_FEATURES`  | Cargo features to enable, with a comma or a space between them                                                                                    |               |
| `CC_RUST_INSTALL`   | Build and install your binary with `cargo install` instead of `cargo build`                                                                       | `false`       |
| `CC_RUN_COMMAND`    | Custom command to run your application                                                                                                            |               |

## Static

[Static Documentation](/doc/deploy/applications/static)

| Name                         | Description                                                                                                                                                               | Default value                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- |
| `CC_HUGO_VERSION`            | Set the Hugo version, for example `0.169`                                                                                                                                 |                                     |
| `CC_BUILD_COMMAND`           | The command to run during the build phase                                                                                                                                 |                                     |
| `CC_OVERRIDE_BUILDCACHE`     | Files and path to put in the build cache, separated by a `:`                                                                                                              |                                     |
| `CC_STATIC_AUTOBUILD_OUTDIR` | The output folder of the static site generator (SSG) auto-build, from the build folder (`CC_APP_FOLDER`, or the repository root). It doesn't change the served folder     | `/cc_static_autobuilt`              |
| `CC_STATIC_CADDYFILE`        | Path to the Caddyfile, from the build folder (`CC_APP_FOLDER`, or the repository root)                                                                                    | `./Caddyfile`                       |
| `CC_STATIC_FLAGS`            | Command line flags to pass to the static web server                                                                                                                       |                                     |
| `CC_STATIC_PORT`             | The port on which the static web server listens for HTTP requests                                                                                                         | `8080`, or `9000` with Request Flow |
| `CC_STATIC_SERVER`           | The server of your static website: `static-web-server`, or `caddy` for `caddy file-server`. Without it, a valid Caddyfile selects `caddy run`                             | `static-web-server`                 |
| `CC_WEBROOT`                 | Path to the folder to serve, looked up in the `CC_APP_FOLDER` folder first, then at the repository root                                                                   | `/`                                 |

> [!NOTE] Static Site Generators (SSG) Auto-build
> Without `CC_BUILD_COMMAND`, Clever Cloud detects and builds a supported static site generator (SSG). `CC_STATIC_AUTOBUILD_OUTDIR` doesn't change the served folder: set `CC_WEBROOT` too. See [Static Site Generators (SSG) Auto-build](/doc/deploy/applications/static/#static-site-generators-ssg-auto-build).

## V (Vlang)

[V (Vlang)](/doc/deploy/applications/v)

| Name          | Description                                              | Default value                 |
| ------------- | -------------------------------------------------------- | ----------------------------- |
| `CC_V_BINARY` | The name of the output binary file.                      | `${APP_HOME}/v_bin_${APP_ID}` |
| `ENVIRONMENT` | Set to `development` to compile without the `-prod` flag |                               |
| `VMODULES`    | Folder of the V modules, kept in the build cache         | `/home/bas/.vmodules/`        |

## Add-ons environment variables

### FS Bucket

[FS Bucket Documentation](/doc/deploy/storage/fs-bucket)

| Name                                                                                  | Description                                                                                                                            | Read Only |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| `BUCKET_HOST`                                                                         | Host of the bucket, added when you link the add-on                                                                                     | ✓         |
| `BUCKET_FTP_USERNAME`                                                                 | FTP and SFTP username of the bucket                                                                                                    | ✓         |
| `BUCKET_FTP_PASSWORD`                                                                 | FTP and SFTP password of the bucket                                                                                                    | ✓         |
| [`CC_FS_BUCKET`](/doc/deploy/storage/fs-bucket/#mount-the-bucket-in-your-application) | Bucket to mount, as `<folder>:<bucket_host>`, optionally followed by `:async`. Add a number for more buckets, such as `CC_FS_BUCKET_1` |           |

### MongoDB

[MongoDB Documentation](/doc/deploy/databases/mongodb)

| Name                        | Description                                          | Default value                         | Read Only |
| --------------------------- | ---------------------------------------------------- | ------------------------------------- | --------- |
| `MONGODB_ADDON_HOST`        |                                                      | Generated upon creation               | ✓         |
| `MONGODB_ADDON_PORT`        |                                                      | Generated upon creation               | ✓         |
| `MONGODB_ADDON_DIRECT_HOST` | Points directly to the VM, bypassing reverse proxies | Generated on demand via the dashboard | ✓         |
| `MONGODB_ADDON_DIRECT_PORT` | Points to ectly to the VM, bypassing reverse proxies | Generated on demand via the dashboard | ✓         |
| `MONGODB_ADDON_DB`          |                                                      | Generated upon creation               | ✓         |
| `MONGODB_ADDON_PASSWORD`    |                                                      | Generated upon creation               | ✓         |
| `MONGODB_ADDON_USER`        |                                                      | Generated upon creation               | ✓         |

### MySQL

[MySQL Documentation](/doc/deploy/databases/mysql)

| Name                      | Description                                          | Default value                         | Read Only |
| ------------------------- | ---------------------------------------------------- | ------------------------------------- | --------- |
| `MYSQL_ADDON_HOST`        |                                                      | Generated upon creation               | ✓         |
| `MYSQL_ADDON_PORT`        |                                                      | Generated upon creation               | ✓         |
| `MYSQL_ADDON_DIRECT_HOST` | Points directly to the VM, bypassing reverse proxies | Generated on demand via the dashboard | ✓         |
| `MYSQL_ADDON_DIRECT_PORT` | Points to ectly to the VM, bypassing reverse proxies | Generated on demand via the dashboard | ✓         |
| `MYSQL_ADDON_DB`          |                                                      | Generated upon creation               | ✓         |
| `MYSQL_ADDON_PASSWORD`    |                                                      | Generated upon creation               | ✓         |
| `MYSQL_ADDON_ROLE`        |                                                      | Generated upon creation               | ✓         |
| `MYSQL_ADDON_USER`        |                                                      | Generated upon creation               | ✓         |

### ProxySQL

[ProxySQL Documentation](/guides/databases/proxysql)

| Name                                | Description                                                                                 | Default value | Read Only |
| ----------------------------------- | ------------------------------------------------------------------------------------------- | ------------- | --------- |
| `CC_ENABLE_MYSQL_PROXYSQL`          | Enable the ProxySQL  feature                                                                | false         |           |
| `CC_MYSQL_PROXYSQL_MAX_CONNECTIONS` | Defines the maximum number of connections the local ProxySQL will open to your MySQL add-on | 10            |           |
| `CC_MYSQL_PROXYSQL_USE_TLS`         | Enable or disable secured connection using TLS to your MySQL add-on                         | true          |           |
| `CC_MYSQL_PROXYSQL_SOCKET_PATH`     | Contains the path to the Unix domain socket used to connect to ProxySQL                     |               | ✓         |

### PostgreSQL

[PostgreSQL Documentation](/doc/deploy/databases/postgresql)

| Name                           | Description                                          | Default value                         | Read Only |
| ------------------------------ | ---------------------------------------------------- | ------------------------------------- | --------- |
| `POSTGRESQL_ADDON_URI`         | Complete URI to connect to the PostgreSQL database   | Generated upon creation               | ✓         |
| `POSTGRESQL_ADDON_HOST`        |                                                      | Generated upon creation               | ✓         |
| `POSTGRESQL_ADDON_PORT`        |                                                      | Generated upon creation               | ✓         |
| `POSTGRESQL_ADDON_DIRECT_HOST` | Points directly to the VM, bypassing reverse proxies | Generated on demand via the dashboard | ✓         |
| `POSTGRESQL_ADDON_DIRECT_PORT` | Points to ectly to the VM, bypassing reverse proxies | Generated on demand via the dashboard | ✓         |
| `POSTGRESQL_ADDON_DB`          |                                                      | Generated upon creation               | ✓         |
| `POSTGRESQL_ADDON_PASSWORD`    |                                                      | Generated upon creation               | ✓         |
| `POSTGRESQL_ADDON_ROLE`        |                                                      | Generated upon creation               | ✓         |
| `POSTGRESQL_ADDON_USER`        |                                                      | Generated upon creation               | ✓         |

### Pgpool-II

[Pgpool-II Documentation](/guides/databases/pgpool)

| Name                                                          | Description                                                                                                                                                                                       | Default value        |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| `CC_ENABLE_PGPOOL`                                            | Enables the Pgpool-II feature                                                                                                                                                                     | false                |
| [`CC_PGPOOL_FOLLOWERS`](/guides/databases/pgpool "Pgpool-II") | JSON array of the followers that receive read queries, each with its `hostname`, `port`, and `weight`                                                                                             | `[]`                 |
| `CC_PGPOOL_SOCKET_PATH`                                       | Contains the path to the Unix domain socket used to connect to Pgpool-II                                                                                                                          | `/var/run/pgpool`    |
| `CC_PGPOOL_EXTRA_USERS`                                       | Add new user/password pairs to the pool_passwd file, separated by commas (user1:password,user2:password…)                                                                                         | ' '                  |
| `CC_PGPOOL_RESERVED_CONNECTIONS`                              | Number of reserved connections                                                                                                                                                                    | 0                    |
| `CC_PGPOOL_LISTEN_BACKLOG_MULTIPLIER`                         | Specifies the length of connection queue from frontend to Pgpool-II                                                                                                                               | 2                    |
| `CC_PGPOOL_LEADER_WEIGHT`                                     | Weight for backend 0 (Leader)                                                                                                                                                                     | 1                    |
| `CC_PGPOOL_NUM_INIT_CHILDREN`                                 | Number of concurrent sessions allowed                                                                                                                                                             | 16                   |
| `CC_PGPOOL_MAX_POOL`                                          | Number of connection pool caches per connection                                                                                                                                                   | 1                    |
| `CC_PGPOOL_CHILD_LIFE_TIME`                                   | Pool exits after being idle for this many seconds                                                                                                                                                 | 300                  |
| `CC_PGPOOL_CHILD_MAX_CONNECTIONS`                             | Pool exits after receiving that many connections                                                                                                                                                  | 0 (no exit)          |
| `CC_PGPOOL_CONNECTION_LIFE_TIME`                              | Connection to backend closes after being idle for this many seconds                                                                                                                               | 0 (no close)         |
| `CC_PGPOOL_CLIENT_IDLE_LIMIT`                                 | Client is disconnected after being idle for that many seconds (even inside an explicit transactions!)                                                                                             | 0 (no disconnection) |
| `CC_PGPOOL_LOG_CONNECTIONS`                                   | Log connections                                                                                                                                                                                   | off                  |
| `CC_PGPOOL_LOG_DISCONNECTIONS`                                | Log disconnections                                                                                                                                                                                | off                  |
| `CC_PGPOOL_LOG_HOSTNAME`                                      | Hostname will be shown in ps status and in logs if connections are logged                                                                                                                         | off                  |
| `CC_PGPOOL_LOG_STATEMENT`                                     | Log all statements                                                                                                                                                                                | off                  |
| `CC_PGPOOL_LOG_PER_NODE_STATEMENT`                            | Log all statements with node and backend informations                                                                                                                                             | off                  |
| `CC_PGPOOL_LOG_CLIENT_MESSAGES`                               | Log any client messages                                                                                                                                                                           | off                  |
| `CC_PGPOOL_LOG_STANDBY_DELAY`                                 | Log standby delay. Valid values are combinations of always, if_over_threshold and none                                                                                                            | if_over_threshold    |
| `CC_PGPOOL_CONNECTION_CACHE`                                  | Activate connection pools                                                                                                                                                                         | on                   |
| `CC_PGPOOL_REPLICATE_SELECT`                                  | Replicate SELECT statements in replication mode                                                                                                                                                   | off                  |
| `CC_PGPOOL_INSERT_LOCK`                                       | Automatically locks a dummy row or a table with INSERT statements to keep SERIAL data consistency                                                                                                 | on                   |
| `CC_PGPOOL_LOBJ_LOCK_TABLE`                                   | When rewriting lo_creat command in replication mode, specify table name to lock                                                                                                                   | ' '                  |
| `CC_PGPOOL_REPLICATION_STOP_ON_MISMATCH`                      | On disagreement with the packet kind sent from backend, degenerate the node which is most likely "minority" If off, just force to exit this session                                               | off                  |
| `CC_PGPOOL_FAILOVER_IF_AFFECTED_TUPLES_MISMATCH`              | On disagreement with the number of affected tuples in UPDATE/DELETE queries, then degenerate the node which is most likely "minority". If off, just abort the transaction to keep the consistency | off                  |
| `CC_PGPOOL_LOAD_BALANCE_MODE`                                 | Activate load balancing mode                                                                                                                                                                      | on                   |
| `CC_PGPOOL_IGNORE_LEADING_WHITE_SPACE`                        | Ignore leading white spaces of each query                                                                                                                                                         | on                   |
| `CC_PGPOOL_READ_ONLY_FUNCTION_LIST`                           | Comma separated list of function names that don't write to database (regexp are accepted)                                                                                                         | ' '                  |
| `CC_PGPOOL_WRITE_FUNCTION_LIST`                               | Comma separated list of function names that write to database (regexp are accepted)                                                                                                               | ' '                  |
| `CC_PGPOOL_PRIMARY_ROUTING_QUERY_PATTERN_LIST`                | Semicolon separated list of query patterns that should be sent to primary node (regexp are accepted)                                                                                              | ' '                  |
| `CC_PGPOOL_DATABASE_REDIRECT_PREFERENCE_LIST`                 | Comma separated list of pairs of database and node id                                                                                                                                             | ' '                  |
| `CC_PGPOOL_APP_NAME_REDIRECT_PREFERENCE_LIST`                 | Comma separated list of pairs of app name and node id                                                                                                                                             | ' '                  |
| `CC_PGPOOL_ALLOW_SQL_COMMENTS`                                | If on, ignore SQL comments when judging if load balance or query cache is possible                                                                                                                | off                  |
| `CC_PGPOOL_DISABLE_LOAD_BALANCE_ON_WRITE`                     | Load balance behavior when write query is issued in an explicit transaction. Valid values are "transaction", "trans_transaction", "dml_adaptive" or "always"                                      | transaction          |
| `CC_PGPOOL_DML_ADAPTIVE_OBJECT_RELATIONSHIP_LIST`             | Comma separated list of object pairs                                                                                                                                                              | ' '                  |
| `CC_PGPOOL_STATEMENT_LEVEL_LOAD_BALANCE`                      | Enables statement level load balancing                                                                                                                                                            | off                  |
| `CC_PGPOOL_SR_CHECK_PERIOD`                                   | Streaming replication check period                                                                                                                                                                | 10                   |
| `CC_PGPOOL_DELAY_THRESHOLD`                                   | Threshold before not dispatching query to standby node Unit is in bytes                                                                                                                           | 10000000             |
| `CC_PGPOOL_HEALTH_CHECK_PERIOD`                               | Health check period                                                                                                                                                                               | 5                    |
| `CC_PGPOOL_HEALTH_CHECK_TIMEOUT`                              | Health check timeout                                                                                                                                                                              | 20                   |
| `CC_PGPOOL_HEALTH_CHECK_MAX_RETRIES`                          | Maximum number of times to retry a failed health check before giving up                                                                                                                           | 8                    |
| `CC_PGPOOL_HEALTH_CHECK_RETRY_DELAY`                          | Amount of time to wait (in seconds) between retries                                                                                                                                               | 5                    |
| `CC_PGPOOL_CONNECT_TIMEOUT`                                   | Timeout value in milliseconds before giving up to connect to backend                                                                                                                              | 10000                |
| `CC_PGPOOL_MEMORY_CACHE_ENABLED`                              | Use the memory cache functionality                                                                                                                                                                | off                  |
| `CC_PGPOOL_MEMQCACHE_TOTAL_SIZE`                              | Total memory size in megabytes for storing memory cache                                                                                                                                           | 64                   |
| `CC_PGPOOL_MEMQCACHE_MAX_NUM_CACHE`                           | Total number of cache entries                                                                                                                                                                     | 1000000              |
| `CC_PGPOOL_MEMQCACHE_EXPIRE`                                  | Memory cache entry life time specified in seconds                                                                                                                                                 | 0                    |
| `CC_PGPOOL_MEMQCACHE_AUTO_CACHE_INVALIDATION`                 | Invalidation of query cache is triggered by corresponding DDL/DML/DCL                                                                                                                             | on                   |
| `CC_PGPOOL_MEMQCACHE_MAXCACHE`                                | Maximum SELECT result size in kilobytes (must be smaller than MEMQCACHE_CACHE_BLOCK_SIZE)                                                                                                         | 400                  |
| `CC_PGPOOL_MEMQCACHE_CACHE_BLOCK_SIZE`                        | Cache block size in megabytes                                                                                                                                                                     | 1                    |
| `CC_PGPOOL_CACHE_SAFE_MEMQCACHE_TABLE_LIST`                   | Comma separated list of table names to memcache that don't write to database (regexp are accepted)                                                                                                | ' '                  |
| `CC_PGPOOL_CACHE_UNSAFE_MEMQCACHE_TABLE_LIST`                 | Comma separated list of table names not to memcache that don't write to database (regexp are accepted)                                                                                            | ' '                  |

### DocumentDB

[DocumentDB Documentation](/doc/deploy/databases/documentdb)

PostgreSQL add-ons created with the `documentdb` option also provide these variables:

| Name                        | Description                                                                | Default value           | Read Only |
| --------------------------- | -------------------------------------------------------------------------- | ----------------------- | --------- |
| `DOCUMENTDB_ADDON_URI`      | Complete URI to connect to the DocumentDB gateway, without the TLS options | Generated upon creation | ✓         |
| `DOCUMENTDB_ADDON_HOST`     |                                                                            | Generated upon creation | ✓         |
| `DOCUMENTDB_ADDON_HOSTNAME` | Same value as `DOCUMENTDB_ADDON_HOST`                                      | Generated upon creation | ✓         |
| `DOCUMENTDB_ADDON_PORT`     |                                                                            | Generated upon creation | ✓         |

### Elastic Stack

[Elastic Stack Documentation](/doc/deploy/databases/elastic)

| Name                                                                                         | Description                                                              | Default value           | Read Only |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------- | --------- |
| `ELASTIC_APM_SERVER_URL`                                                                     | URI to connect APM Server                                                | Generated upon creation | ✓         |
| `ES_ADDON_APM_HOST`                                                                          | APM Server hostname                                                      | Generated upon creation | ✓         |
| `ES_ADDON_APM_AUTH_TOKEN`                                                                    | Authentication token to send metrics to APM Server                       | Generated upon creation | ✓         |
| `ELASTIC_APM_SECRET_TOKEN`                                                                   | Authentication token to send metrics to APM Server                       | Generated upon creation | ✓         |
| `ES_ADDON_APM_USER`                                                                          | Username credential used by APM Server to send metrics to Elasticsearch  | Generated upon creation | ✓         |
| `ES_ADDON_APM_PASSWORD`                                                                      | Password credential used by APM Server to send metrics to Elasticsearch  | Generated upon creation | ✓         |
| `ES_ADDON_KIBANA_HOST`                                                                       | Kibana hostname                                                          | Generated upon creation | ✓         |
| `ES_ADDON_KIBANA_USER`                                                                       | Username credential used by Kibana to query Elasticsearch                | Generated upon creation | ✓         |
| `ES_ADDON_KIBANA_PASSWORD`                                                                   | Password credential used by Kibana to query Elasticsearch                | Generated upon creation | ✓         |
| `ES_ADDON_URI`                                                                               | URI to query Elasticsearch                                               | Generated upon creation | ✓         |
| `ES_ADDON_HOST`                                                                              | Elasticsearch hostname                                                   | Generated upon creation | ✓         |
| `ES_ADDON_USER`                                                                              | Username credential to authenticate to Elasticsearch                     | Generated upon creation | ✓         |
| `ES_ADDON_PASSWORD`                                                                          | Password credential to authenticate to Elasticsearch                     | Generated upon creation | ✓         |
| `ES_ADDON_VERSION`                                                                           | ElasticSearch Version                                                    | 7                       | ✓         |
| [`CC_JAVA_APM_AGENT_ENABLE`](/doc/deploy/databases/elastic/#java-apm-agent "Java APM agent") | Set to `true` to attach the APM agent to each JVM of a Java application  |                         |           |
| `CC_JAVA_APM_AGENT_CONTINUOUS`                                                               | Set to `true` to also attach the APM agent to each JVM that starts later |                         |           |

### Blackfire

| Name                         | Description                                                          | Default value          | Read Only |
| ---------------------------- | -------------------------------------------------------------------- | ---------------------- | --------- |
| `ENABLE_BLACKFIRE`           | Enable the Blackfire extension                                       | false                  |           |
| `CC_BLACKFIRE_SERVER_TOKEN`  | The server token used to authenticate with Blackfire                 | ' '                    | ✓         |
| `CC_BLACKFIRE_SERVER_ID`     | The server id used to authenticate with Blackfire                    | ' '                    | ✓         |
| `CC_BLACKFIRE_LOG_LEVEL`     | Sets the verbosity of Agent’s log output                             | 1                      | ✓         |
| `CC_BLACKFIRE_MEMORY_LIMIT`  | Sets the maximum allowed RAM usage (megabytes) when ingesting traces | 500                    | ✓         |
| `CC_BLACKFIRE_COLLECTOR`     | Sets the URL of Blackfire’s data collector                           | <https://blackfire.io> | ✓         |
| `CC_BLACKFIRE_TIMEOUT`       | Sets the Blackfire API connection timeout                            | 15                     | ✓         |
| `CC_BLACKFIRE_STATSD`        | Sets the statsd server to send agent’s statistics                    | ' '                    | ✓         |
| `CC_BLACKFIRE_STATSD_PREFIX` | Sets the statsd prefix to use when sending data                      | blackfire              | ✓         |

### New Relic

| Name                                                                                                                                                                                          | Description                             | Default value | Read Only |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------- | --------- |
| [`NEW_RELIC_APP_NAME`](https://docs.newrelic.com/docs/apm/agents/java-agent/configuration/java-agent-configuration-config-file/#ev-NEW_RELIC_APP_NAME "New Relic documentation")              | Contains the application name           |               |           |
| [`NEW_RELIC_LICENSE_KEY`](https://docs.newrelic.com/docs/apm/agents/java-agent/configuration/java-agent-configuration-config-file/#ev-NEW_RELIC_LICENSE_KEY "New Relic documentation" )       | Contains your New Relic account license |               |           |
| [`CC_NEWRELIC_BROWSER_MONITORING_AUTO_INSTRUMENT`](https://docs.newrelic.com/docs/apm/agents/php-agent/configuration/php-agent-configuration/#inivar-autorum "New Relic documentation" )      |                                         |               |           |
| [`CC_NEWRELIC_DISTRIBUTED_TRACING_ENABLED`](https://docs.newrelic.com/docs/apm/agents/php-agent/configuration/php-agent-configuration/#inivar-distributed-enabled "New Relic documentation" ) |                                         |               |           |
| [`CC_NEWRELIC_ERROR_COLLECTOR_ENABLED`](https://docs.newrelic.com/docs/apm/agents/php-agent/configuration/php-agent-configuration/#inivar-err-enabled "New Relic documentation" )             |                                         |               |           |
| [`CC_NEWRELIC_TRANSACTION_TRACER_ENABLED`](https://docs.newrelic.com/docs/apm/agents/php-agent/configuration/php-agent-configuration/#inivar-tt-enable "New Relic documentation" )            |                                         |               |           |
| [`CC_NEWRELIC_TRANSACTION_TRACER_RECORD_SQL`](https://docs.newrelic.com/docs/apm/agents/php-agent/configuration/php-agent-configuration/#inivar-tt-sql "New Relic documentation" )            | obfuscated                              |               |           |

### Pulsar

[Pulsar Documentation](/doc/deploy/pulsar/)

| Name                       | Description                                                        | Default value           | Read Only |
| -------------------------- | ------------------------------------------------------------------ | ----------------------- | --------- |
| `ADDON_PULSAR_BINARY_URL`  | URL of the Pulsar protocol, with TLS, for client libraries         | Generated upon creation | ✓         |
| `ADDON_PULSAR_BINARY_PORT` | Port of the Pulsar protocol, with TLS                              | Generated upon creation | ✓         |
| `ADDON_PULSAR_HOSTNAME`    | Host of the Pulsar cluster                                         | Generated upon creation | ✓         |
| `ADDON_PULSAR_HTTP_URL`    | URL of the admin API, with TLS                                     | Generated upon creation | ✓         |
| `ADDON_PULSAR_HTTP_PORT`   | Port of the admin API, with TLS                                    | Generated upon creation | ✓         |
| `ADDON_PULSAR_NAMESPACE`   | Namespace of the add-on, its real ID                               | Generated upon creation | ✓         |
| `ADDON_PULSAR_TENANT`      | Tenant of the add-on: ID of its organisation or personal space     | Generated upon creation | ✓         |
| `ADDON_PULSAR_TOKEN`       | [Eclipse Biscuit](https://doc.biscuitsec.org/) token of the add-on | Generated upon creation | ✓         |

### Redis

[Redis Documentation](/doc/deploy/databases/redis)

| Name             | Description | Default value           | Read Only |
| ---------------- | ----------- | ----------------------- | --------- |
| `REDIS_HOST`     |             | Generated upon creation | ✓         |
| `REDIS_PORT`     |             | Generated upon creation | ✓         |
| `REDIS_PASSWORD` |             | Generated upon creation | ✓         |

### Secrets & Keys (KMS)

[Secrets & Keys (KMS) Documentation](/doc/security/kms)

| Name                | Description                                                       | Default value           | Read Only |
| ------------------- | ----------------------------------------------------------------- | ----------------------- | --------- |
| `VAULT_ADDR`        | Full URL of the Vault-compatible KMS endpoint                     | Generated upon creation | ✓         |
| `VAULT_ADMIN_TOKEN` | Token with the `admin` grant, to seal and unseal your tenant      | Generated upon creation | ✓         |
| `VAULT_HOST`        | Hostname of the KMS endpoint                                      | Generated upon creation | ✓         |
| `VAULT_PORT`        | Port of the KMS endpoint                                          | Generated upon creation | ✓         |
| `VAULT_TOKEN`       | Token with the `tenant` grant, for every secret and key operation | Generated upon creation | ✓         |

### VPN

The VPN add-on provides a fixed-ip outgoing node. This can be used to work with services protected by ip address filtering. `CC_VPN_*` variables will be provided by Clever Cloud upon setup, the only configuration you have to provide is a list of CIDRs (eg. 1.2.3.0/24) for which you want the traffic to be routed through the exit node.

> [!NOTE]
> New setups use the `CC_VPN_*` names listed below. The previous `VPN_ADDON_*` names (and `VPN_TARGETS`) are deprecated and kept only for backward compatibility with existing setups.

| Name                   | Description                                                                                                              | Default value     | Read Only |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------- | --------- |
| `CC_VPN_DNS_OVERRIDES` | Domains to resolve with the DNS servers of the VPN, as `domain1,domain2:ip1,ip2`                                         |                   |           |
| `CC_VPN_DNS_OVERRIDE`  | A domain and the DNS servers that resolve it, as `domain,ip1,ip2`. Add `_1`, `_2`, and so on to set several              |                   |           |
| `CC_VPN_CACRT`         | Server CA certificate                                                                                                    |                   |           |
| `CC_VPN_CIPHER`        | Cipher to use CIPHER, can be either {cipher_suite}:{hmac_alg} or only {cipher_suite}                                     | DES-EDE3-CBC:SHA1 |           |
| `CC_VPN_COMP_LZO`      | LZO compression: `yes`, `no`, `adaptive`, or `disable`, which removes the directive for the OpenVPN kernel offload (DCO) | yes               |           |
| `CC_VPN_CRT`           | Client certificate                                                                                                       |                   |           |
| `CC_VPN_DEVTYPE`       | Kernel virtual interface kind to use ("tap" or "tun")                                                                    | tun               |           |
| `CC_VPN_HOST`          | Server host or IP address                                                                                                |                   |           |
| `CC_VPN_KEY`           | Client certificate private key                                                                                           |                   |           |
| `CC_VPN_PORT`          | Server port                                                                                                              |                   |           |
| `CC_VPN_TAKEY`         | Pre-shared secret                                                                                                        |                   |           |
| `CC_VPN_TARGETS`       | Comma-separated list of CIDRs for which you want the traffic to be routed through the exit node                          |                   |           |
