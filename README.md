# Startup Signal

**AI agent that turns real customer complaints into validated startup opportunities.**

Final project for *Vibe Coding & AI Agent Engineering* at Business and
Technology University. Built with Google AI Studio.

**Author:** Ana Kenchadze

---

## Problem

Companies and founders receive thousands of customer complaints, but raw
complaint text is long, emotional and hard to act on. Valuable product
opportunities stay hidden inside it.

## Solution

Startup Signal reads real complaint narratives, groups them into themes,
backs every theme with verbatim quotes, and suggests one startup idea per
theme, so a founder can see what hurts customers most in seconds.

## How the AI agent works

| Step | What happens |
|------|--------------|
| **Input** | The user selects the CFPB complaint set or uploads a custom CSV / text |
| **Step 1** | The agent groups complaints into 3-4 themes with count, share (%), severity, frustration level and a one-sentence startup idea |
| **Step 2** | The agent extracts verbatim quotes with complaint IDs and a short reasoning for each grouping |
| **Output** | KPI cards, bar chart, expandable theme cards, dev ticket, Markdown report |

The agent calls the Gemini API. A built-in offline mode exists as a fallback
and is labeled as such in the interface.

## Features

- Two-step AI agent (themes first, then quotes as evidence)
- "Ask Questions" box with answers backed by the data and complaint IDs
- Signal map and complaint timeline
- Evaluation tab comparing agent output with human labels
- In-app survey
- Team Code access
- Export report as Markdown, copy dev ticket
- English and Georgian interface (EN | KA); original quotes stay in English

## Data

- **Source:** CFPB Consumer Complaint Database
  https://www.consumerfinance.gov/data-research/consumer-complaints/
- Complaint texts, IDs and dates are used as published by the source.
- CFPB data covers the United States only.

## Evaluation

Agent output is compared with labels assigned by hand. Accuracy is computed
from the number of matches, not hardcoded. See the Evaluation tab in the app.

## Limitations

- Small sample; results are illustrative and do not represent the whole market
- CFPB data is US-only and limited to financial products
- AI grouping can be wrong or biased; always check the quotes and IDs
- Severity and frustration levels are model estimates, not measured facts
- Survey answers stored inside the app stay in the user's own browser
- Free API quotas are limited and may change

## Tech stack

- React, TypeScript, Vite
- Node server (`server.ts`) for AI calls
- Gemini API (Google AI Studio)

## Run locally

```bash
git clone https://github.com/anakentchadze1-ops/startup-signal.git
cd startup-signal
npm install
cp .env.example .env
npm run dev
```

Open `.env` and set your own `GEMINI_API_KEY`
(get one at https://aistudio.google.com/apikey).

| Variable | Purpose |
|----------|---------|
| `GEMINI_API_KEY` | Your Gemini API key |
| `APP_URL` | URL where the app is hosted |

> **Security:** never commit a real API key. `.env` is listed in
> `.gitignore`; only `.env.example` with placeholders is in the repository.

## Project structure

```
src/            React app (UI, agent logic, translations)
server.ts       Server that calls the Gemini API
index.html      App entry
.env.example    Environment variable placeholders
```

## Sources

- CFPB Consumer Complaint Database: https://www.consumerfinance.gov/data-research/consumer-complaints/
- Gemini API: https://ai.google.dev/
- Google AI Studio: https://aistudio.google.com/
