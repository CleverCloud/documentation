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
