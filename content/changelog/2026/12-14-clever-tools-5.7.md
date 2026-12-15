---
title: "Clever Tools 5.7: better support for AI agents"
date: 2026-12-14
description: Clever Tools 5.7 adapts to the AI agents that run it, gives the help of each command as JSON, and names the experimental feature a command or an option needs
tags:
  - clever-tools
  - cli
authors:
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

[Clever Tools 5.7.0](https://github.com/CleverCloud/clever-tools/releases/tag/5.7.0) is available. It adapts to the AI agents that run it, and gives the help of each command as JSON. It also names the experimental feature a command or an option needs, and fixes the exit code of `clever ssh` after an interactive session.

## When an AI agent runs Clever Tools

Many AI agents set the `AI_AGENT` environment variable to their name in the commands they run, and you can set it in the configuration of yours. Clever Tools then never asks a question, even in a terminal: a command that needs an answer fails, and says what it expects from you. When an option can answer, the error usually names it, so the agent can use it once you agree, such as `--yes` for a deletion.

`clever login` fails without `--token` and `--secret`, and `clever tokens create` fails as it needs your password: run them yourself. `clever ssh` needs `--instance` when several instances run, and fails rather than ask about a host key or a passphrase. When an update is available, the `version check` commands of Kubernetes, Keycloak, Metabase, and Otoroshi print the command to run instead of asking.

Clever Tools also disables colors, unless you force them, and prints the URL that a command such as `clever console` would open in a browser. It adds facts for agents at the end of `clever help`. Set the variable to `0` to turn this off:

```bash
AI_AGENT=0 clever profile
```

## Help as JSON

With `--format json`, `clever help` lists the commands as JSON, and `clever help <command>` or `--help` gives the arguments and options of a command. Each one comes with its description, type, default value, and accepted values when known, and whether it's required. Commands and options also have a status, `beta` or `stable`, and each command gives its usage and examples:

```bash
clever help --format json
clever help env set --format json
clever addon create --help --format json | jq '.options[].name'
```

The help of `clever curl` now lists its arguments, with the same examples as before.

## Experimental features

Clever Tools hides the commands and options of an experimental feature until you enable it. For such a command, it used to print the help of the closest known command, and for such an option, `Unknown option`. It now names the feature to enable:

```text
clever k8s is an experimental command, enable it with: clever features enable k8s
```

## Other changes

`clever ssh` now exits with the code of `ssh` after an interactive session, as it did with `--command`. Clever Tools also sends its name and version in the `User-Agent` header of its API requests, with the name of the AI agent, if any. Log streams, event streams, and `clever curl` don't.

## How to upgrade

To upgrade Clever Tools, follow the [update guide](/doc/tools/cli/install/update/) for the installation method you use. For example with `npm`:

```bash
npm install -g clever-tools
clever version
```

- [Learn more about AI agents and Clever Tools](/doc/ai-llms/#ai-agent)
- [Learn more about experimental features](/doc/tools/cli/#features)
