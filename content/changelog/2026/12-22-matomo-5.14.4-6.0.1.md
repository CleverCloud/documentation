---
title: Matomo 5.14.4 and 6.0.1 are available
description: Security improvements in both releases, and fixes for reports in Matomo 5.14.4
date: 2026-12-22
tags:
  - addons
  - matomo
authors:
  - name: Alexandre Bocquier
    link: https://github.com/abocquierCC
    image: https://github.com/abocquierCC.png?size=40
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

Our Matomo add-on now offers Matomo `5.14.4` and `6.0.1`, the latest releases of Matomo 5 and Matomo 6. Matomo `5.14.4` is now the default version. Both releases bring security improvements: update your add-ons as soon as possible.

## What's new

Both releases harden the interface and the API. Content rendered by the server, such as report labels, can no longer be evaluated as a template expression. The Annotations API rejects a period that isn't enabled, and links built from the current URL no longer carry a second value for a parameter they set. In Matomo `6.0.1`, Tracking Spam Prevention only bans an IP address set with the `cip` tracking parameter when the token of the request has Super User access, and dashboards only keep the widgets that render a report.

Matomo `5.14.4` fixes the Referrers reports and the Visits Log for visits that keep a referrer without its URL, the totals of flattened or pivoted reports, and the value axis of static graphs with negative values.

No major database upgrade is required within a major version. Moving from Matomo 5 to 6 migrates the database, which can take several minutes on a large database.

## How to update

An add-on set to `latest` moves to Matomo `6.0.1` at its next rebuild:

```bash
clever matomo rebuild myMatomo
```

For an add-on that runs a release, click `Update available` on its dashboard in the [Console](https://console.clever-cloud.com), choose `5.14.4` or `6.0.1`, then click `Update and rebuild`. You can also use the Clever Cloud API, with `clever curl` and the `matomo_` ID that `clever matomo get` shows:

```bash
clever curl https://api.clever-cloud.com/v4/addon-providers/addon-matomo/addons/matomo_xxx/version/check

clever curl -X POST -H "Content-Type: application/json" -d '{"targetVersion":"5.14.4"}' \
  https://api.clever-cloud.com/v4/addon-providers/addon-matomo/addons/matomo_xxx/version/update
```

Choose `5.14.4` to stay on Matomo 5. Moving from Matomo 5 to `6.0.1` also brings the changes [described in our Matomo 6 announcement](/changelog/2026/11-24-matomo-6/). This move can't be undone, as Matomo doesn't run a version older than its database: before you move to Matomo 6, check the [backups of your MySQL add-on](/doc/deploy/databases/mysql/#database-daily-backup-and-retention) and that your plugins support it.

- [Learn more about Matomo 5.14.4](https://matomo.org/changelog/matomo-5-14-4/)
- [Learn more about Matomo 6.0.1](https://matomo.org/changelog/matomo-6-0-1/)
- [Learn more about Matomo on Clever Cloud](/doc/deploy/services/matomo/)
