# Public Asset Governance Dashboard

## Overview
An interactive dashboard for visualizing Public Asset Governance maturity levels across 8 pillars for Georgia, Kosovo, and Serbia. Data is sourced from a published Google Spreadsheet.

## Architecture
- **Frontend**: React SPA with Recharts for visualizations, Shadcn UI components, Tailwind CSS
- **Backend**: Express.js server that fetches and parses CSV data from a published Google Spreadsheet
- **Data Source**: Published Google Spreadsheet (CSV format) with 5-minute caching

## Key Files
- `server/googleSheets.ts` - Fetches and parses the published CSV spreadsheet data
- `server/routes.ts` - API endpoint `/api/dashboard` serving parsed governance data
- `shared/schema.ts` - TypeScript types for the dashboard data model
- `client/src/pages/dashboard.tsx` - Main dashboard page with pillar filter dropdown
- `client/src/components/overview-view.tsx` - Overview dashboard with radar chart, bar charts, distribution chart, and summary table
- `client/src/components/pillar-view.tsx` - Pillar detail view with bar chart, heatmap, and detailed indicator table
- `client/src/components/maturity-badge.tsx` - Color-coded maturity level badge component
- `client/src/lib/constants.ts` - Color schemes and maturity level mappings

## Data Model
- 8 Pillars: Accounting & Reporting, Cadastres & Registries, Strategic Planning & Resourcing, Efficiency & Revenue Mobilization, Accountability & Controls, Digital Government, Climate Resilience, Capacity & Skills
- 42 Indicators across all pillars
- 3 Countries: Georgia, Kosovo, Serbia
- 4 Maturity Levels: Incipient (1), Nascent (2), Emerging/Intermediate (3), Advanced (4)

## Features
- Dropdown filter: Overview + 8 individual pillars
- Overview: Country summary cards, radar chart, maturity distribution, pillar-by-pillar comparison, summary table
- Pillar detail: Country averages, indicator bar chart, heatmap, detailed table with indicator drill-down dialog
- Responsive design with professional governance theme
