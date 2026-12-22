# Authoring guide

This guide explains how to add and maintain the repository content: pages and their structure, their metadata, shared content, examples, deployment guides, runtime pages, and changelog entries.

For the text itself, follow the [style guide](./style-guide.md). To check and submit your change, follow [CONTRIBUTING.md](../CONTRIBUTING.md).

## Add a page or guide

Create new content from the archetypes in [`archetypes/`](../archetypes/), which set the front matter and the structure of each kind of page. These examples create a guide, a documentation page, and an application runtime page:

```bash
hugo new content --kind guides guides/frameworks/my-framework.md
hugo new content doc/develop/my-feature.md
hugo new content --kind applications doc/deploy/applications/my-runtime.md
```

Store a guide in the section that matches its subject, and add it to the section index. Add the card of a guide in `guides/static-sites/` to [`content/shared/static-guides.md`](../content/shared/static-guides.md), which this index and the Static runtime pages include.

Link a new page from the pages that cover its subject or a related product, such as a network feature, and link them from it. When it documents a capability people look for, also [list it for AI agents](#list-a-product-for-ai-agents).

Archetypes set `draft: true`, so regular builds exclude unfinished pages. Preview drafts locally with `hugo server --buildDrafts`. When the page is ready to publish, remove the `draft` field instead of setting it to `false`.

## Organize the pages of a product

Before you add, split, merge, or move the pages of a product, see how the documentation covers similar products, such as the other add-ons of its section, and follow their structure. [Pulsar](../content/doc/deploy/pulsar/) is an example: a main page, a page for a feature, and a page of code examples. If another structure serves readers better, explain why in the pull request. To change the structure of the site, [open an issue first](../CONTRIBUTING.md#propose-a-change).

The main page of an add-on or a service gives what most readers need, in the order they need it. It explains what the product does, how to create it and connect to it, its daily use, and the limits that apply to the whole product, not those of one feature. When the product has other pages, the main page links to each where readers need it, and ends with Go Further cards. Runtime pages follow [their own structure](#write-a-runtime-page).

Each other page covers one subject that some readers need, such as a feature, a tool, or an integration. Name it after its subject, not its format: avoid pages such as *Reference*, *Use cases*, or *FAQ*, which gather unrelated topics. A use case that relies on one feature goes next to it. Code examples in several languages, or a scenario across products, can get their own page, or a [deployment guide](#write-a-deployment-guide).

Give each piece of information one place, because explanations repeated across pages drift apart. Another page can recall it in a sentence, with a link. When several pages must show the same content, use [shared content](#shared-content).

To split or merge pages that are already published, follow [Move, merge, or remove a page](#move-merge-or-remove-a-page).

## Set the front matter

Hugo front matter stores the metadata of a page. This project uses the following fields:

| Field           | Status      | Purpose                                                                                                 |
| --------------- | ----------- | ------------------------------------------------------------------------------------------------------- |
| `aliases`       | Optional    | Redirects paths that existed previously. Omit the `/developers` base path, for example `/doc/docker`    |
| `authors`       | Changelog   | Lists contributors with `name`, `link`, and `image` fields                                              |
| `date`          | Changelog   | Sets the publication date or date-time in [ISO 8601](https://en.wikipedia.org/wiki/ISO_8601) format     |
| `description`   | Recommended | Provides the description of the page for search results and search engines                              |
| `draft`         | Optional    | Excludes unfinished content from regular builds when set to `true`. Remove the field before publication |
| `excludeSearch` | Optional    | Excludes the page from the search index when set to `true`. Set it for changelog entries                |
| `keywords`      | Optional    | Lists search keywords                                                                                   |
| `linkTitle`     | Optional    | Sets a short sidebar label, usually the product name, and defaults to `title`                           |
| `tags`          | Changelog   | Lists lowercase product tags with consistent spelling                                                   |
| `title`         | Required    | Sets the page heading and search-oriented title. The generated HTML title adds the Clever Cloud name    |
| `type`          | Optional    | Selects a content layout and uses `docs` outside the changelog                                          |
| `weight`        | Optional    | Orders pages in the sidebar and defaults to `0`                                                         |

Write a descriptive `title`, for search engine optimization (SEO), that doesn't repeat `Clever Cloud`: the generated HTML title includes it. Keep `linkTitle` short, usually the product name, to fit in the sidebar.

Don't add `aliases` to a new page: use them only to preserve URLs that existed previously. The [Hugo front matter documentation](https://gohugo.io/content-management/front-matter/) describes the supported formats and the built-in fields.

## Move, merge, or remove a page

When a page moves to another URL, or when you merge its content into another page:

- Add the old URL to the `aliases` of the destination page, so that Hugo keeps serving a redirect
- Carry over every alias the removed page already declared: they must keep resolving
- Update internal links to target the new URL directly instead of relying on the redirect
- Check each redirect in the build output before committing

Updating the links matters most in the shared blocks of `content/shared/`, which many pages include.

## Update every page a behavior affects

A platform behavior often appears on several pages, such as a runtime page, a guide, and the FAQ. For a change, search `content/` for its environment variables, headers, and messages, and update every page that describes them: no page should contradict another.

## Use shortcodes and shared content

This documentation uses the [Hextra theme](https://imfing.github.io/hextra/), whose [shortcodes](https://imfing.github.io/hextra/docs/guide/shortcodes/) improve readability:

- [Asciinema](https://imfing.github.io/hextra/docs/guide/shortcodes/asciinema/), with `{{< asciinema file="demo.cast" >}}`, plays a terminal recording
- [Badges](https://imfing.github.io/hextra/docs/guide/shortcodes/others/#badge), with `{{< badge "Beta" >}}`, mark the status of an element
- [Cards](https://imfing.github.io/hextra/docs/guide/shortcodes/cards/), with `{{< cards >}}`, link to related resources
- [Details](https://imfing.github.io/hextra/docs/guide/shortcodes/details/), with `{{% details title="Full log" closed="true" %}}`, fold optional content
- [File trees](https://imfing.github.io/hextra/docs/guide/shortcodes/filetree/), with `{{< filetree/container >}}`, show the structure of a project
- [Galleries](https://imfing.github.io/hextra/docs/guide/shortcodes/gallery/), with `{{< gallery >}}` and `{{< gallery-item >}}` children, show several images
- Hero subtitles, with `{{< hextra/hero-subtitle >}}`, introduce a guide
- [Steps](https://imfing.github.io/hextra/docs/guide/shortcodes/steps/), with `{{% steps %}}`, suit the `/guides/` section, or any tutorial
- [Tabs](https://imfing.github.io/hextra/docs/guide/shortcodes/tabs/), with `{{< tabs >}}` and named `{{< tab name="npm" >}}` children, show alternatives side by side

Use details for content only some readers need, such as a long log or a complete configuration file. The main path of the page then stays short. Store a terminal recording in `static/`. The Markdown output of a page, which large language models read, drops it: show the commands it plays in a code block too.

By default, tab blocks with the same names, in the same order, share their selection: choosing a tab in one selects it in the others. The browser remembers this choice. Name the tabs of similar blocks the same way, such as `npm`, `pnpm`, and `yarn`, in this order.

When a page shows several tools, such as a CLI and SDKs, give a tab in each section to every tool that supports its operation, and say which ones don't, and why. Order the tabs consistently with the rest of the page and of the documentation.

Hugo adds the `/developers` base path to Markdown links and images. A card's `link` and a figure's `src` keep their local paths as written: include the base path, such as `/developers/doc/deploy/applications/` in a card link.

The project adds its own shortcodes in [`layouts/shortcodes/`](../layouts/shortcodes/), such as `runtimes_versions` for the tables of versions. It also adds a `list` parameter to the `youtube` shortcode of Hugo, to embed a playlist, such as `{{< youtube list="PLTC-ts2h37r4" >}}`. The [style guide](./style-guide.md#callouts) explains how to choose and write callouts.

### Diagrams

Draw a process or an architecture, such as the path of a request, with [Mermaid](https://mermaid.js.org/), in a code block of the `mermaid` language. The theme renders the diagram, and the Markdown output of the page keeps its code. Always explain in the text what the diagram shows: it illustrates the explanation, it doesn't replace it.

````markdown
```mermaid
flowchart LR
    Client --> LB[Load balancer] --> Application
```
````

### File trees

Show the structure of a project, such as where a runtime expects its files, with a file tree. Nest `filetree/folder` and `filetree/file` in a `filetree/container`, and add `state="closed"` to a folder to fold it:

```markdown
{{< filetree/container >}}
  {{< filetree/folder name="my-application" >}}
    {{< filetree/file name="mise.toml" >}}
    {{< filetree/folder name="src" state="closed" >}}
      {{< filetree/file name="main.go" >}}
    {{< /filetree/folder >}}
  {{< /filetree/folder >}}
{{< /filetree/container >}}
```

The Markdown output of the page turns the tree into a nested list.

### Icons

Cards, tabs, and the `{{< icon "cube" >}}` shortcode take the name of an icon from these sources:

- The [Heroicons](https://heroicons.com) the theme provides, such as `cube`
- The icons of the project in [`data/icons.yaml`](../data/icons.yaml), such as `docs-suite`
- [Simple Icons](https://simpleicons.org), for brands and products, with the `simple:` prefix, such as `simple:postgresql`

The Markdown output of a page drops its icons: don't let an icon carry information on its own.

### Shared content

When several pages need the same content, write it once in a page of [`content/shared/`](../content/shared/). Include it in each of them with the `include` shortcode of the theme, here for `content/shared/env-injection.md`:

```markdown
{{% include "shared/env-injection" %}}
```

Hugo never publishes this section: its pages only serve the pages that include them. A block that starts with a shortcode needs a front matter, even an empty one: otherwise, Hugo reads its `{{` as a JSON front matter. The headings of a shared block appear in the table of contents of these pages, and `hugo server` reloads them when the block changes.

### Images

Store documentation images under `static/images/`, and reference them with Markdown:

```markdown
![Alt text](/images/your-image.jpg "Image title")
```

When the image needs attributes, such as a width limit, use the Hugo [`figure` shortcode](https://gohugo.io/shortcodes/figure/), with the `/developers` base path in `src`:

```markdown
{{< figure src="/developers/images/your-image.jpg" alt="Alt text" title="Image title" width="800px">}}
```

### Glossary terms

Add a term, its abbreviation, and its definition to [`data/en/termbase.yaml`](../data/en/termbase.yaml), then write it with the `term` shortcode of the theme, such as `{{< term "WAR" >}}`. The site shows the definition on hover, and the Markdown output writes it in parentheses.

### Product status

When a product is in beta or in private access, show its status the same way everywhere:

- A `> [!NOTE]` callout at the top of each of its pages, such as `> [!NOTE] Secrets & Keys (KMS) is in private access`
- The `tag` of every card that leads to this page, `Beta` or `Private access`
- A badge next to an element of a page, such as a table row or an option, when only this element has a status

Explain in the callout what the status implies, such as the data not to store or where to share feedback. The Markdown output of a page keeps the tags of cards and the text of badges.

### Source formatting

Keep each paragraph on one line. A single line break inside a paragraph renders as a space: the paragraph only looks shorter in the source. To read shorter lines, enable word wrap in the display settings of your editor instead. When a line must break in the rendered page, end it with a backslash. End every text file with a newline character.

## Write commands and examples

Provide complete examples that run, with real commands and configurations. Add setup context and expected output when they help. Use realistic names instead of `foo`, `bar`, or `example`, and exact environment variable names, such as `CC_WEBROOT`.

When an example uses a name from the project of readers, such as the object of their application, say which one to adapt. Test the examples of a security setting, such as trusted proxies, with forged requests too: a client can send its own headers.

In documentation pages, test each command you add or change, and the behavior it shows, so that you know it works as written. Run these tests on a test account, never on resources in use. As a coding agent, run them only once the person you work with approves. Deployment guides and runtime pages follow their own rules, below.

When the platform doesn't behave as expected, don't document the bug as a behavior. Report it in an issue or in the pull request, and describe the intended behavior only once Clever Cloud confirms the fix.

Handle credentials in examples as in production. Make the files that hold a credential readable by their owner only, such as with `umask 077`. Give each application the token with the fewest rights it needs. When a credential leaks, first revoke it at its source.

Keep commands literally copyable. Don't use shell-invalid placeholders or bracketed optional arguments in executable code blocks: show optional variants separately, or explain where to add the flag. Archetypes are the exception: replace their placeholders, such as `<runtime>` or `RUNTIME`, before you publish the page.

Add code comments only when they explain non-obvious behavior.

Set the language of every code block, which markdownlint checks, such as `bash` for commands, `text` for their output, or the format of a file. When a block shows a file, give its name in `filename`. To link this name to the file in a repository, add the folder URL in `base_url`. Highlight the lines readers must change with `hl_lines`, as the [syntax highlighting](https://imfing.github.io/hextra/docs/guide/syntax-highlighting/) of the theme allows:

````markdown
```toml {filename="mise.toml",hl_lines=[2]}
[tools]
"github:Pagefind/pagefind" = "1.6.0"
```
````

## Configure dependencies

All non-Docker runtimes provide a shared set of tools and version-management variables, whatever the runtime of the application. For example, `CC_NODE_VERSION` can select Node.js in a PHP application, while `CC_PHP_VERSION` can select PHP in a Node.js application. Other shared tools include Composer, Gradle, Hugo, and Python.

Prefer these dedicated environment variables, and the package managers the runtime already provides, when they manage a dependency or its version. If a Mise task also needs a runtime-managed tool, derive its Mise version from the dedicated environment variable instead of hard-coding the same version twice.

For other deployment dependencies, prefer [Mise](https://mise.jdx.dev/) and a suitable backend, such as [HTTP](https://mise.jdx.dev/dev-tools/backends/http.html) or [GitHub](https://mise.jdx.dev/dev-tools/backends/github.html), over custom download scripts. Pin their versions whenever it's appropriate.

Don't document the deprecated `clevercloud/*.json` configuration files and fields when environment variables or the detection of the project replace them. Document them only when they have no alternative.

## Write a deployment guide

Prefer one clear path that uses platform defaults and native features. Follow every documented command from a fresh project, and test every behavior the guide promises. Verify the default build and run configuration before documenting any scaling override.

Write the Clever Tools commands the way recent guides do:

- Follow their option style, including short Clever Tools options where established
- Omit `-a` when the current directory is linked to only one application
- Use an application alias to disambiguate or link resources
- Place the standard `clever domain` and custom-domain example right after the application creation

When a guide needs a portable password-generation example and OpenSSL is already a prerequisite, use `openssl rand -base64 32`.

Check that the command output you capture in a guide doesn't expose credentials, tokens, add-on environment values, or unrelated account data. Validate public-storage claims with an unauthenticated request, and persistence claims after a restart or rebuild.

## Write a runtime page

The pages of `content/doc/deploy/applications/` describe how Clever Cloud builds and starts each runtime. Start from the `applications` [archetype](#add-a-page-or-guide), which sets their structure: overview, mandatory needs with a minimal application, build phase, version, caches, Clever Tasks, and Go Further cards.

Give a minimal application, with the command to try it locally when the ecosystem has one. When the application starts its own web server, it listens on `0.0.0.0` and on the port in `PORT`. When Clever Cloud starts the server, such as Puma for Ruby, explain it instead.

Show the commands the build runs, in their order, and the variables that change them. Deploy every example, and test every behavior the page describes, including the failures it warns about. Remove what you can't verify.

When Clever Cloud provides a list of versions, add it to [`data/runtime_versions.yml`](../data/runtime_versions.yml), and generate the table with the `runtimes_versions` shortcode, not by hand. Quote the versions in this file, so that YAML doesn't read `3.10` as `3.1`. When the project sets its version, such as a Stack snapshot, explain how instead.

Keep the headings deployment logs link to, such as *Manage your static files and assets* on the Ruby page: the link checker doesn't see them. Link related pages with cards in a *Go Further* section, not with shared content blocks.

## Add a changelog entry

Only Clever Cloud team members add entries to `content/changelog/`, one per significant platform update. To report an error, [open an issue](https://github.com/CleverCloud/documentation/issues). Keep entries concise, and focused on what users need to understand or act on.

Store each entry under its publication year, and name it with the `MM-DD-title.md` format, such as `content/changelog/2026/08-26-product-update.md`. Multiple entries can share the same date. Show complete command sequences, and commit the entry with the pages it relies on, as the [commit conventions](../CONTRIBUTING.md#commit-messages) explain.

A changelog entry can use the following front matter:

```yaml
---
title: Product 1.2 is available
description: Product 1.2 adds a new feature and fixes an upgrade issue
date: 2026-08-26
tags:
  - product
authors:
  - name: Clever Cloud
    link: https://github.com/CleverCloud
    image: https://github.com/CleverCloud.png?size=40
excludeSearch: true
---
```

## Change an agent skill

The [`skills/`](../skills/) folder holds the [Agent Skills](https://agentskills.io) Clever Cloud publishes for the AI agents of its users, not for the ones that work on this repository:

- `clever-cloud`: what the code of an application must respect on the platform
- `clever-tools`: how to run Clever Tools, for the latest release

Each skill is a single `SKILL.md` file, in a folder of the same name. Keep it short: an agent loads it whole. Write what agents get wrong, and link to the Markdown version of a page, such as `https://www.clever.cloud/developers/doc/manage/cron/index.html.md`, for the rest. Use full URLs without shortcodes, as agents read the file as it is.

The `description` of the front matter is the only part an agent reads before it chooses a skill: say when to use it, in 1,024 characters at most. Hugo generates `/developers/skills/index.json`, with the description and the digest of each skill, from these files.

When you change a page, check whether a skill states the same fact. When you update the CLI reference, check the commands and options of `clever-tools` against it.

## List a product for AI agents

Hugo generates `/developers/ard.json` from [`data/ard.yaml`](../data/ard.yaml), in the [Agentic Resource Discovery](https://agenticresourcediscovery.org) (ARD) format. Registries read it. An AI agent can then find Clever Cloud when its user looks for a managed database, scheduled jobs, or a private network.

When you document a new product or a capability people look for, add its page to this file, with two to five requests it answers. Write them in the words of someone who doesn't know the name of the product, such as "run a script in the cloud and pay only while it runs" for Clever Tasks. Only write a request the page itself answers, and leave out products in private access.

The address and the description come from the page. Registries index both the requests and the description. Name the product, its protocols, and its limits in the description, such as a beta or an access on request. A new skill needs its requests too, or the build fails.

## Update generated content

Don't edit the body of [`content/doc/cli-reference.md`](../content/doc/cli-reference.md) by hand. It comes from the documentation of a Clever Tools release, and this repository maintains only its front matter. Regenerate it from the latest release, or from the version you pass as argument, with:

```bash
scripts/update-cli-reference.sh
scripts/update-cli-reference.sh 5.3.0
```

The script keeps the front matter of the page.

## Change the theme and assets

- Don't override global styles for font type, size, or color
- Comment your code if you add custom CSS
- Import only the relevant classes from an external CSS tool, not the whole file
- Prefer self-hosting over a CDN, which can impact the performance of the site when used in `<head>`

A CDN remains fine for test purposes, when you submit your pull request and deploy a review app.
