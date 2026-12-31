---
type: docs
linkTitle: Install Clever Tools
title: Install Clever Tools
description: Install Clever Tools CLI with comprehensive commands, automation features, and management capabilities for efficient deployment
keywords:
- installation
- clever-tools
- cli
- setup
- deployment
- management
aliases:
- /doc/manage/cli/install
- /cli/install
- /doc/cli-setup
- /doc/cli/install
- /doc/manage/install
- /doc/install
---

Clever Tools is available as a npm package, through package managers, or as a standalone binary on many systems:

- [Node.js](#nodejs)
  - [npm](#npm)
  - [pnpm](#pnpm)
  - [Bun](#bun)
  - [Yarn](#yarn)
- [GNU/Linux](#gnulinux)
  - [Arch Linux (AUR)](#arch-linux-aur)
  - [CentOS/Fedora (.rpm)](#centosfedora-rpm)
  - [Debian/Ubuntu (.deb)](#debianubuntu-deb)
  - [Exherbo](#exherbo)
  - [Other distributions (.tar.gz)](#other-distributions-targz)
- [macOS](#macos)
  - [Homebrew](#homebrew)
  - [Binary (.tar.gz)](#binary-targz)
- [Windows](#windows)
  - [WinGet](#winget)
  - [Binary (.zip)](#binary-zip)
- [Docker](#docker)
  - [Dockerfile](#dockerfile)
- [Mise package manager](#mise-package-manager)
- [Nix package manager](#nix-package-manager)
- [Enabling autocompletion](#enabling-autocompletion)
- [Use Clever Tools from an AI assistant](#use-clever-tools-from-an-ai-assistant)

To upgrade an existing installation, follow the [update guide](/doc/tools/cli/install/update/).

## Node.js

Clever Tools is available as [a npm package](https://www.npmjs.com/package/clever-tools), which requires Node.js 24 or later. Install it globally with the package manager you use.

### npm

```bash
npm install -g clever-tools
```

### pnpm

```bash
pnpm add -g clever-tools
```

### Bun

```bash
bun add -g clever-tools
```

### Yarn

```bash
yarn global add clever-tools
```

## GNU/Linux

### Arch Linux (AUR)

If you use Arch Linux, install Clever Tools from AUR. Two packages are available. They provide the same `clever` command, so you can't install both side by side:

- [`clever-tools`](https://aur.archlinux.org/packages/clever-tools/): the Node.js flavor, it runs on the `nodejs` package of your system
- [`clever-tools-bin`](https://aur.archlinux.org/packages/clever-tools-bin/): a self-contained binary, with no runtime dependency

If you use an AUR helper like `yay`, run:

```bash
yay -S clever-tools
```

Or, for the self-contained binary:

```bash
yay -S clever-tools-bin
```

### CentOS/Fedora (.rpm)

If you use a GNU/Linux distribution that uses `.rpm` packages like CentOS or Fedora, run:

```console
curl -s https://clever-tools.clever-cloud.com/repos/cc-nexus-rpm.repo > /etc/yum.repos.d/cc-nexus-rpm.repo
yum update
yum install clever-tools
```

> [!TIP]
> Clever Cloud hosts the `.rpm` packages on its [public Nexus instance](/doc/tools/cli/install/nexus-config/)

### Debian/Ubuntu (.deb)

If you use a GNU/Linux distribution that uses `.deb` packages like Debian or Ubuntu, run:

```console
curl -fsSL https://clever-tools.clever-cloud.com/gpg/cc-nexus-deb.public.gpg.key | gpg --dearmor -o /usr/share/keyrings/cc-nexus-deb.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/cc-nexus-deb.gpg] https://nexus.clever-cloud.com/repository/deb stable main" | tee -a /etc/apt/sources.list
apt update
apt install clever-tools
```

> [!TIP]
> Clever Cloud hosts the `.deb` packages on its [public Nexus instance](/doc/tools/cli/install/nexus-config/). \
> Our PGP key is required to trust the repository

### Exherbo

If you are using Exherbo, run:

```console
cave resolve repository/CleverCloud -zx1
cave resolve clever-tools-bin -zx
```

### Other distributions (.tar.gz)

If you use another GNU/Linux distribution, download the `.tar.gz` archive and extract the binary in your `PATH`:

```console
curl -O https://clever-tools.clever-cloud.com/releases/latest/clever-tools-latest_linux.tar.gz
tar xvzf clever-tools-latest_linux.tar.gz
cp clever-tools-latest_linux/clever ~/.local/bin/
```

> [!TIP]
> The packages are available on Clever Cloud's Cellar bucket: [clever-tools-latest_linux.tar.gz](https://clever-tools.clever-cloud.com/releases/latest/clever-tools-latest_linux.tar.gz). \
> Retrieve any release by replacing `latest` (path and filename) with the version number you need.

## macOS

Clever Tools only provides macOS binaries for Apple Silicon processors. On an Intel Mac, use the [npm package](#nodejs).

### Homebrew

If you use macOS and you have [Homebrew](https://brew.sh) installed, run:

```console
brew install CleverCloud/homebrew-tap/clever-tools
```

### Binary (.tar.gz)

If you use macOS, but you don't have [Homebrew](https://brew.sh) installed, download the `.tar.gz` archive and extract the binary in your `PATH`:

```console
curl -O https://clever-tools.clever-cloud.com/releases/latest/clever-tools-latest_macos.tar.gz
tar xvzf clever-tools-latest_macos.tar.gz
cp clever-tools-latest_macos/clever ~/.local/bin/
```

> [!TIP]
> The packages are available on Clever Cloud's Cellar bucket: [clever-tools-latest_macos.tar.gz](https://clever-tools.clever-cloud.com/releases/latest/clever-tools-latest_macos.tar.gz). \
> Retrieve any release by replacing `latest` (path and filename) with the version number you need.

## Windows

### WinGet

If you use Windows run in a terminal:

```console
winget install CleverTools
```

### Binary (.zip)

You can also download the `.zip` archive and extract the binary in your `PATH`:

```PowerShell
Invoke-WebRequest https://clever-tools.clever-cloud.com/releases/latest/clever-tools-latest_win.zip -OutFile clever-tools-latest_win.zip
Expand-Archive .\clever-tools-latest_win.zip -DestinationPath .
$env:PATH += ";$(Resolve-Path .\clever-tools-latest_win\)"
```

> [!TIP]
> The packages are available on Clever Cloud's Cellar bucket: [clever-tools-latest_win.zip](https://clever-tools.clever-cloud.com/releases/latest/clever-tools-latest_win.zip). \
> Retrieve any release by replacing `latest` (path and filename) with the version number you need.

## Docker

If you are using Docker, use the [Clever Tools image from Docker Hub](https://hub.docker.com/r/clevercloud/clever-tools/).

```console
docker pull clevercloud/clever-tools
docker run --rm clevercloud/clever-tools version
```

### Dockerfile

In your `Dockerfile` copy `clever-tools` from the image itself with a simple one liner:

```Dockerfile
COPY --from=clevercloud/clever-tools /bin/clever /usr/local/bin/clever
```

## Mise package manager

If you use [Mise](https://mise.jdx.dev), install Clever Tools globally from its GitHub releases through the [GitHub backend](https://mise.jdx.dev/dev-tools/backends/github.html):

```bash
mise use -g github:CleverCloud/clever-tools
```

To install a specific version globally, add it after `@`:

```bash
mise use -g github:CleverCloud/clever-tools@5.2.0
```

Mise selects the release archive for your operating system. These binaries target x64 on Linux and Windows, and Apple Silicon on macOS. For other architectures, use the [npm package](#nodejs).

To pin a version for a project, add it to its `mise.toml`:

```toml {filename="mise.toml"}
[tools]
"github:CleverCloud/clever-tools" = "5.2.0"
```

## Nix package manager

If you are using Nix on NixOS or any other compatible system, the package is available in both `stable` and `unstable` channels. Follow [these instructions](https://search.nixos.org/packages?channel=unstable&show=clever-tools&from=0&size=50&sort=relevance&type=packages&query=clever-tools).

## Enabling autocompletion

The clever-tools CLI comes with a comprehensive auto-completion system. Some installation methods through package managers will try to enable it automatically. If not, use this for bash:

```bash
clever --bash-autocomplete-script $(which clever) | sudo tee /usr/share/bash-completion/completions/clever
```

For zsh, run `print -l -- $fpath` to list the directories zsh searches for completions. If `/usr/share/zsh/vendor-completions` is missing or isn't on that list, use an existing system directory from the list. Keep the file name `_clever`.

```zsh
completion=$(clever --zsh-autocomplete-script clever) && [ -n "$completion" ] &&
  printf '%s\n' "$completion" | sudo tee "/usr/share/zsh/vendor-completions/_clever" > /dev/null
```

Start a new zsh session with [`compinit`](https://zsh.sourceforge.io/Doc/Release/Completion-System.html#Use-of-compinit) enabled to load `_clever`.

## Use Clever Tools from an AI assistant

The `clever-tools` skill teaches AI coding assistants such as Claude Code, Cursor, Codex, or GitHub Copilot its commands and options. Each action runs on your machine, so connect your account with `clever login` before adding the skill:

```bash
npx skills add https://www.clever.cloud --skill clever-tools
```

For the project or global choice, updates and other ways an agent can drive the platform, see [Drive Clever Cloud from an AI agent](/doc/ai-llms/#teach-your-assistant-clever-tools).
