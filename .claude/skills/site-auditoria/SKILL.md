---
name: site-auditoria
description: "Reviews sites and produces verifiable findings on functionality, accessibility, performance, and basic SEO. Use before delivery or to diagnose defects; can fix when requested, without inventing scores or compliance."
---

# Website Quality Audit

Audit what is accessible and authorized. Determine URL/environment or directory, main flow and mode: report or fix. A code audit is not equivalent to an audit of the running site.

## Perform a risk-based review
First check the business flow: CTA, navigation, form, confirmation, and actual destination. Do not send data to real clients or systems just to test; use sandbox or authorized test data. A valid field in the browser does not prove server validation.
Review accessibility focusing on semantics, labels, focus order, keyboard, contrast, error messages, and reduced motion. Automated tools complement manual review; they do not certify compliance alone.
In performance, record tool, device/network, and date of measurement. Differentiate lab metrics from real user metrics. If not measured, treat as hypothesis: media size, excessive loading, layout shift, or unnecessary JS.
In SEO, check title, description, desired indexing, canonical, headings, links, and social metadata. Preview should not be confused with production. Check removal of indexing blocks at launch when indexing is desired; preserve noindex in private demos. Do not promise ranking or copy structured data that does not correspond to the company.
Use [references/fontes.md](references/fontes.md) when you need to confirm criteria.

## Report and fix
For each finding, report evidence, steps to reproduce, impact, priority, and suggested fix. Classify as confirmed, hypothesis, or untested. Avoid lists of generic problems the site does not have.
If authorized to fix, make focused changes and repeat affected tests. Record limitations, including no-browser environment. Do not record credentials, client personal data, or private links in shareable reports.
Deliver `auditoria-site.md` with a summary of blockers, findings, and coverage. The conclusion “ready to deliver” depends on the main flow working, not on an invented score.

## Application examples
Read [references/exemplos.md](references/exemplos.md) for a concrete case and delivery limits.
