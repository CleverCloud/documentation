---
title: "Images update: cron jobs fix for .NET, Erlang, FrankenPHP, Go, Haskell, Linux, Rust, and V"
description: New images for the .NET, Erlang/Elixir, FrankenPHP, Go, Haskell, Linux, Rust, and V runtimes fix an issue with cron jobs
date: 2026-12-31
tags:
  - images
  - update
authors:
  - name: Maxime Sorin
    link: https://github.com/s0dyy
    image: https://github.com/s0dyy.png?size=40
excludeSearch: true
---

We updated the images of the .NET, Erlang/Elixir, FrankenPHP, Go, Haskell, Linux, Rust, and V runtimes only. Besides minor package updates, this release focuses on fixing cron jobs.

The images of [December 29](/changelog/2026/12-29-images-update/) introduced an issue which could make cron jobs fail. They included cronie 1.8.0, the new version of our cron daemon. Its default service configuration now isolates cron jobs more strictly. Its release notes don't mention this breaking change, and our tests didn't detect it.

We've added tests to catch regressions like this one before a release. We're also developing a new tool to better detect breaking changes in the software our images include. It will help us further improve the quality of our releases.

We will redeploy the affected applications, so you have nothing to do.
