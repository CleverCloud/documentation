---
title: "Console: update Matomo, count Keycloak active users, and list Otoroshi resources"
description: The Console updates Matomo add-ons to another version, shows the monthly active users that the price of Keycloak add-ons now counts, and lists the Cellar and exporter add-ons of Otoroshi add-ons
date: 2026-12-01
tags:
  - console
  - addons
authors:
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

The dashboards of the Matomo, Keycloak, and Otoroshi add-ons in the [Clever Cloud Console](https://console.clever-cloud.com) show more. You update Matomo from there, see the monthly active users of Keycloak, and open every resource of Otoroshi.

## Update Matomo

When the add-on runs a release of Matomo and a newer one exists, its dashboard shows an `Update available` button. Choose the target version, then click `Update and rebuild`. The Console moves the add-on to it, and links to the logs where you follow the rebuild.

It's the same update as the API call of the [Matomo 6 entry](/changelog/2026/11-24-matomo-6/#how-to-update). Moving a single-instance add-on to Matomo 6 deletes its Redis add-on, and the `Resources` section of the dashboard no longer lists it. Check the backups of your MySQL add-on before you move to a new major version.

## Keycloak active users

The [new pricing of Keycloak as a Service](https://www.clever.cloud/blog/engineering/2026/10/06/keycloak-as-a-service-pricing-november-2026/) applies to invoices issued from December 1, 2026, which bill active users counted since November 1. Beyond 100 per month, each costs from €0.050 excl. VAT, decreasing by tier. It applies to every Keycloak add-on, including those created before November 1, 2026, which keep their smaller PostgreSQL plan.

The dashboard of each add-on now shows their number for the current month. An active user is one with a login, a token refresh, or other session activity since midnight UTC on the first of the month.

## Otoroshi resources

The dashboard of an Otoroshi add-on now lists all the resources created with it, and opens them in a click. Next to its Java application and Redis add-on, it shows the Cellar add-on and the exporter you created it with: Pulsar, Elastic Stack, or PostgreSQL.

- [Learn more about Matomo versions](/doc/deploy/services/matomo/#versions-and-updates)
- [Learn more about Keycloak on Clever Cloud](/doc/deploy/services/keycloak/)
- [Learn more about Otoroshi on Clever Cloud](/doc/deploy/services/otoroshi/)
