---
type: docs
linkTitle: IAM (Roles)
title: Roles and organisations
description: Create organisations in your Clever Cloud account, add collaborators, and give them roles with the rights they need
keywords:
- roles
- users
- accounts
- organisations
- collaboration
- permissions
- team
aliases:
- /account/organizations
- /doc/account/organizations
- /doc/admin-console/organizations
- /doc/iam-roles
- /doc/organisations/roles
- /doc/security-compliance/iam-roles/
- /doc/security-compliance/iam/
- /doc/security-compliance/roles/
- /doc/organizations
- /doc/security/iam
---

Organisations help developers, accountants, managers, and admins work together. Each organisation has its own billing, so you can create as many as you need: to separate private and business applications, several businesses, or the units of a company.

Once you create an organisation, add collaborators and give them [roles](#roles-and-privileges), which define their rights.

Each organisation has its own identifier, such as `orga_xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`.

## Add an organisation

To add an organisation, open the organisation switcher at the top of the sidebar, then select **Add new organisation**.

## Roles and privileges

The table below describes rights assigned to roles:

| Role                            | Admin | Manager | Developer | Accountant |
| ------------------------------- | ----- | ------- | --------- | ---------- |
| Add Member                      | ✓     | ✓       |           |            |
| Remove Member                   | ✓     | ✓       |           |            |
| Add Application                 | ✓     | ✓       | ✓         |            |
| Remove Application              | ✓     | ✓       |           |            |
| Add / Remove add-on             | ✓     | ✓       |           |            |
| Edit organisation               | ✓     | ✓       |           |            |
| Delete organisation             | ✓     |         |           |            |
| Access Bills & Receive Invoices | ✓     |         |           | ✓          |
| Access Repositories             | ✓     | ✓       | ✓         |            |

## Restrict members with tags

Tags limit what a Manager or a Developer sees. Once such a member gets a tag, such as `production` or `env:staging`, they only see the resources with this exact tag. With several tags, they see the resources with at least one of them. Tags never restrict Admins, nor Accountants, whose role already limits them to billing. Untagged members see what their role allows.

The API enforces such restrictions, so they hold in the Console, in Clever Tools, and in the API calls of the member. For a tagged member, the other resources don't show up in any list. A request on one of them, or on its logs or variables, answers as if it didn't exist.

Only an Admin can set the tags of members, with the [API](/api/) or [Clever Tools](/doc/tools/cli/organisations/#tag-members) and its experimental `tags` feature: the Console doesn't manage them. Tag the resources first, then the member, so that they never lose access to the resources they work on:

```bash
clever features enable tags
clever tags add app_xxx env:staging
clever tags add postgresql_xxx env:staging
clever members tags add my-organisation giulia.rossi@example.com env:staging
```

A resource a tagged member creates gets their tag. With several tags, they give one of them at creation, or the request fails:

```bash
clever create -t node my-application --org my-organisation --tag env:staging
```

On an existing resource, they only add or remove their own tags, and never the last one that gives them access.
