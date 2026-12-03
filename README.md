# n8n-nodes-companystack

Official **n8n** community nodes and trigger for **[CompanyStack](https://companystack.co.uk)** — UK company intelligence, Companies House profiles, parsed multi-year iXBRL/PDF accounts, financial health scores, parent/subsidiary ownership trees, HM Land Registry corporate property holdings, B2B prospects, KYB compliance checks, sanctions screening, and real-time UK company change monitoring.

## Installation

### In n8n (Community Nodes)

1. Open **Settings → Community Nodes** in your n8n instance.
2. Select **Install a community node**.
3. Enter `n8n-nodes-companystack` and confirm.

### Via npm

```bash
npm install n8n-nodes-companystack
```

## Credentials (API Key Required)

Every node operation authenticates with your own CompanyStack API key:

1. Sign up for a free or paid account at [companystack.co.uk/dashboard/keys](https://companystack.co.uk/dashboard/keys) and generate an API key (`cs_live_...`).
2. In n8n, add a new **CompanyStack API** credential and paste your API key.
3. Click **Test** to verify your connection against `GET /company/00445790`.

## Included Nodes

### 1. CompanyStack Trigger (`companyStackTrigger`)
Start workflows automatically when UK companies file accounts, change directors, register charges, enter insolvency, or match your filters:
- **My Monitored Watchlist Changes** — polls `GET /changes?watchlist=true` with persistent cursor state.
- **All Filtered UK Company Changes** — filter by **Change Types**, **Company Numbers**, **SIC Codes**, or **Postcodes**.

### 2. CompanyStack (`companyStack`) — 24 Operations across 7 Resources (`usableAsTool: true`)

- **Company (9):** Resolve (`POST /company/resolve`), Get Profile (`GET /company/{n}`), Bulk Lookup (`POST /company/bulk`), Search (`GET /company/search`), Recent Incorporations (`GET /company/recent`), Group Structure, Payment Risk (*Can They Pay?*), Identifiers (LEI/ISIN), Website.
- **Enrichment (3):** Full Enrichment (`GET /enrichment/company/{n}`), Parsed Accounts (`GET /accounts/{n}`), Shareholders (`GET /company/{n}/shareholders`).
- **Intelligence (3):** Health Score (`GET /intelligence/health/{n}`), KYB Check (`POST /kyb/check`), Sanctions Screening (`GET /sanctions/company/{n}`).
- **Officers & People (2):** Search Officers (`GET /officers/search`), Get Company Officers (`GET /officers/company/{n}`).
- **Prospects & Compliance (3):** Find Prospects (`GET /prospects`), Filing Deadlines (`GET /compliance/deadlines`), ECCTA Identity Verification (`GET /compliance/identity/{n}`).
- **Lists & Monitoring (3):** List Watchlists (`GET /lists`), Add Companies to List (`POST /lists/{id}/items`), Get List Alerts (`GET /lists/{id}/alerts`).
- **Live Register (1):** Get Register Bundle (`GET /live/register/{n}`).

## Ready-to-Import Workflow Templates

Import any JSON file from the `templates/` directory directly into n8n (**Workflows → Import from File**):
- `templates/crm-deal-enrichment.json` — Resolve UK company + Health Score + Payment Risk
- `templates/watchlist-change-monitor.json` — Trigger on monitored UK company changes + fetch updated profile
- `templates/kyb-onboarding-check.json` — Automated KYB compliance check + global sanctions screening

## Support & Documentation

- API Docs & OpenAPI 3.1: [https://companystack.co.uk/docs](https://companystack.co.uk/docs)
- Support: [https://companystack.co.uk/contact](https://companystack.co.uk/contact)

## License

MIT
