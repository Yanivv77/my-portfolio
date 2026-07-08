---
name: site-publication
description: "Prepares and publishes sites on GitHub, Vercel, and authorized domain, verifying build, environment, and delivery. Use for deploy, publication, or handoff checklist; preparation does not imply authorization to publish or change DNS."
---

# Site publication and delivery

Turn the finished project into a verifiable delivery. Read repository instructions, Git status, scripts, and configuration. Preserve user changes. Identify account, repository, project, branch, and environment before any remote change.

## Prepare
Run installation according to the lockfile and relevant available checks. Do not invent a build script when the project does not have one. Check routes, assets, API URLs, forms, metadata, and licenses of delivered files.
List names and purpose of required variables in `.env.example`, without secret values. Separate variables exposed on the client from private server ones. Check ignores and versioned files to prevent inclusion of credentials. Never copy a real `.env` into the delivery ZIP.
Consult [references/fontes.md](references/fontes.md) and the current provider documentation for commands and behavior. Use existing hosting if the user did not request migration.

## Publish within authorized scope
When deploy authorization exists, confirm the concrete destination by context and do a first preview when useful. Do not interpret “prepare to publish” as production authorization. If production has already been explicitly authorized, do not request redundant approval.
Link variables to the correct environment; environment changes may require a new deploy. For domain, inspect existing records and present exact changes. Preserve MX/TXT and other services; do not replace the entire DNS zone to connect a site. External changes depend on corresponding authorization.

## Verify and deliver
Check the final deploy status, the URL actually returned, internal routes, and main flow in the published environment. HTTP 200 alone does not prove a functional form. Record unexecuted tests and pending dependencies.
Deliver `entrega-site.md` with URL, environment, commit when available, files/repository, maintenance instructions, responsible parties, and rollback to a previous version. Do not promise instant DNS propagation or active domain without verification. If publishing was not possible, deliver the build/preparation and the specific lock, without inventing a URL.

## Application examples
Read [references/exemplos.md](references/exemplos.md) for a concrete case and delivery limits.
