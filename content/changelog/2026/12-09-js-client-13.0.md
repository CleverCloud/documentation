---
title: 'JS Client 13.0: Node.js 24, safer request paths, and lighter streams'
description: Clever Cloud JS client 12.6.14 to 13.0.0 reject the request paths that would target another resource, make streams lighter and more reliable, and move to Node.js 24
date: 2026-12-09
tags:
  - client
  - javascript
authors:
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

[Clever Cloud JS client 13.0.0](https://github.com/CleverCloud/clever-client.js/releases/tag/v13.0.0) is available, and requires Node.js 24. With 12.6.14 and 12.6.15, it rejects paths targeting another resource and lightens streams. Update your code if you run Node.js 22, support older browsers, pass `cache` to `stream()`, or write stream commands.

## Node.js 24 and browsers

The package now declares `"engines": { "node": ">=24" }`. On Node.js 22, npm and pnpm print a warning, or refuse to install it with `engine-strict`, as Yarn 1 does. Upgrade the runtime of your application to Node.js 24 or later before you update `@clevercloud/client`. If you stay on Node.js 22, 12.6.15 already brings the path checks and the logs stream fix.

In browsers, the package follows a [support policy](https://github.com/CleverCloud/clever-client.js#which-browsers-are-supported): it uses the features that are Baseline widely available. These have worked in Chrome, Edge, Firefox, and Safari for 30 months. Streams and polling helpers now rely on `Promise.withResolvers()`. Most commands sort their results with `Array.prototype.toSorted()`, as do environment variable helpers, the legacy `esm/` client included. Older browsers need a polyfill.

## Request paths

Commands encode the values they put in a URL path, but encoding leaves `.` and `..` unchanged, and URL parsers resolve them as dot segments. Removing a tag named `..` sent a `DELETE` request to the application itself. A command whose path would hold a `.`, `..`, or empty segment now throws a `CcClientError` with the `INVALID_PATH_SEGMENT` code, before it sends anything.

An empty value at the end of a path, such as `undefined`, throws too, as it would target the parent collection, such as the tags of the application. `client.stream()` rejects with the same error, instead of returning a stream that retries it on every attempt. `safeUrl`, which `@clevercloud/client/cc-client.js` exports for your own clients, applies the same check, and now encodes non-string values too:

```javascript
import { DeleteTagCommand } from '@clevercloud/client/cc-api-commands/tag/delete-tag-command.js';
import { isCcClientError } from '@clevercloud/client/utils/error-utils.js';

try {
  await client.send(new DeleteTagCommand({ applicationId, tag }));
} catch (error) {
  if (!isCcClientError(error) || error.code !== 'INVALID_PATH_SEGMENT') {
    throw error;
  }
  showInvalidTag(tag);
}
```

## Lighter and more reliable streams

Streams parse their messages with far fewer allocations, which cuts the garbage collection pauses of busy log streams, most of all in Firefox. They no longer build debug data for each message when debug is off. They also bypass the HTTP cache of the browser, as `EventSource` does, so that Chromium no longer sends a reconnection twice when the stream it replaces is aborted.

A logs stream lowers the `limit` of its reconnection by the logs it already delivered. Streams opened from the same command used to share this count, so each new stream reset it for the others. Each stream now keeps its own.

## Stream configuration and commands

`CcClient.stream()` no longer accepts `cache` in its configuration. This option never had any effect, as the client never serves a stream from its cache, and TypeScript now rejects it. Remove it from your calls to `client.stream()`:

```diff
-const stream = await client.stream(command, { cache: { ttl: 5000 }, retry: null });
+const stream = await client.stream(command, { retry: null });
```

`client.stream()` now calls `toRequestParams()` of a stream command once, instead of before each attempt. If your own stream command changes its request from one attempt to the next, move this logic to a subclass of `CcStream` that overrides `_adjustRequestParams()`.

A logs command that extends `AbstractLogsStreamCommand` loses `_computeLimit()`. Pass `params.limit` as is instead, as the commands of the client do: their stream lowers it on each reconnection, by the logs already delivered.

## How to upgrade

Update `@clevercloud/client` in your project:

```bash
npm install @clevercloud/client@13.0.0
```
