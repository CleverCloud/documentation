---
title: "Tags: restrict what Managers and Developers see"
description: Tags on organisation members limit a Manager or a Developer to the resources that share one of them, and the API, the Console, Clever Tools, and Terraform share resource tags
date: 2026-12-09
tags:
  - console
  - security
authors:
  - name: David Legrand
    link: https://github.com/davlgd
    image: https://github.com/davlgd.png?size=40
excludeSearch: true
---

Tags label your applications, add-ons, Kubernetes clusters, and Network Groups. Set on the members of an organisation, they now restrict what Managers and Developers see. The API, the Console, Clever Tools, and Terraform also share the tags of a resource.

## Restrict members to some resources

Members can carry tags too. As soon as a Manager or a Developer gets a tag, they only see the resources with this exact tag, such as the applications and add-ons of an environment. With several tags, they see the resources with at least one of them. Tags never restrict Admins, nor Accountants, whose role already limits them to billing. Untagged members see what their role allows.

- [Learn more about the roles of an organisation](/doc/security/iam-roles/#roles-and-privileges)

The API enforces such restrictions, so they hold in the Console, in Clever Tools, and in the API calls of the member. For a tagged member, the other resources don't show up in any list. A request on one of them, or on its logs or variables, answers as if it didn't exist.

Only an Admin can tag members. Clever Tools and the API are the only tools that do it for now. With [Clever Tools 5.6](/changelog/2026/12-09-clever-tools-5.6/) and its experimental `tags` feature, tag the resources first, then the member, so that they keep access to them:

```bash
clever features enable tags
clever tags add app_xxx env:staging
clever tags add postgresql_xxx env:staging
clever members tags add my-organisation giulia.rossi@example.com env:staging
clever members list my-organisation --tag env:staging
```

The first command enables the `tags` commands. The next two tag an application and an add-on with `env:staging`. The fourth gives this tag to a Manager or a Developer, who now only sees the resources of the staging environment. The last one lists the members with this tag.

## Tags shared across tools

Set the tags of a resource with the tool that suits you, and find them in the others:

- In the [API](/api/), with the tag endpoints of applications, add-ons, and clusters
- In Clever Tools, with `clever tags`, or with `--tag` when you create a resource
- In Terraform, with the `tags` attribute of applications, add-ons, and clusters
- In the Console, from the information page of an application or the settings of an add-on

Tags take any form, such as a plain word like `production` or a key and a value like `env:staging` or `team:web`. Whatever its form, a tag given to a member restricts what they see, and `--tag` filters the lists of Clever Tools on it.

In the Console, the [sidebar filter and the search bar](/changelog/2026/11-26-console-tag-filter/) find applications and add-ons by any tag, such as `tag:production`. Only `project:` tags also group them: `project:website` moves the applications and add-ons that carry it to a sidebar section named after the project.

- [Learn more about projects in the Console](/doc/tips-and-tricks/#group-your-resources-by-project)
- [Learn more about restricting members with tags](/doc/security/iam-roles/#restrict-members-with-tags)
- [Learn more about the Terraform provider](/doc/tools/terraform/)
