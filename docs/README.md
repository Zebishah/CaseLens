# CaseLens documentation

## Architecture and development

- [Current architecture](ARCHITECTURE.md)
- [Deployment and setup](DEPLOYMENT.md)
- [Apify deployment](APIFY_DEPLOYMENT.md)
- [Intercom developer hub](INTERCOM_DEVELOPER_HUB.md)
- [AI assistant](AI_ASSISTANT.md)
- [Security](SECURITY.md)

## Product and verification

- [Case study](CASE_STUDY.md)
- [Demo guide](DEMO_GUIDE.md)
- [Benchmarks](BENCHMARKS.md)
- [Acceptance matrix](HR_INTELLIGENCE_ACCEPTANCE_MATRIX.md)
- [Production readiness audit](FINAL_PRODUCTION_READINESS_AUDIT.md)
- [Product audit](PRODUCT_AUDIT.md)
- [Supported deployment baseline](PORTFOLIO_FREEZE.md)
- [Reviewer access](RECRUITER_ACCESS.md)
- [Demonstration evidence](RECRUITER_EVIDENCE.md)

## Engineering history

Historical findings are not current architecture claims. See [history](history/README.md) for planning and previous hardening records.

The application workspace remains under `Intercom-app/` because its path is part of the existing deployment and CI configuration. The backend's ordered SQL migrations are version-controlled in `Intercom-app/backend/scripts/`; generated Drizzle output is ignored.
