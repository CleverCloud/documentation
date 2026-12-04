---
title: "Console: filter resources by tag, and leave the page of a deleted resource"
description: The sidebar filter and the search bar of the Console narrow your applications and add-ons by tag, and the page of an application or an add-on deleted elsewhere closes and tells you why
date: 2026-11-26
tags:
  - console
  - navigation
authors:
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

The [Clever Cloud Console](https://console.clever-cloud.com) now filters your applications and add-ons by tag, and its pages follow the resources deleted elsewhere.

## Filter by tag

The filter at the top of the sidebar understands a new keyword, `tag:`. Followed by a tag, such as `tag:production` or `tag:env:prod`, it lists the applications and add-ons that carry it. The whole tag must match, whatever its case. Combine it with the other keywords, such as `is:app tag:production`, to list the applications of your production environment.

The search bar, which opens with `/`, now narrows its results with `tag:` and `project:` too, as the sidebar does.

## Deleted resources

Another member of your organisation, or you from Clever Tools or another tab, can delete an application or an add-on while its page is open. The page used to stay open, and its logs kept querying the API. The Console now leaves for the overview of the organisation, and a message names the deleted resource until you close it. Deleting an application or an add-on from its own page now always shows a confirmation.

- [Learn more about the sidebar filter](/doc/tips-and-tricks/#filter-the-sidebar-like-a-pro)
