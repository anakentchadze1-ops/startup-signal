import { ComplaintItem, VALID_COUNTRIES, VALID_US_STATES } from '../data/complaints.ts';
import { classifyNarrativeHeuristic } from './heuristicEngine.ts';

function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseCustomComplaintsCsv(csvText: string): ComplaintItem[] {
  const lines = csvText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) return [];

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const quoteIdx = headers.findIndex((h) =>
    ['quote', 'narrative', 'complaint', 'text', 'description', 'body'].includes(h)
  );
  if (quoteIdx === -1) return [];

  const stateIdx = headers.findIndex((h) => ['state', 'us_state', 'st'].includes(h));
  const countryIdx = headers.findIndex((h) =>
    ['country', 'country_code', 'iso', 'iso2', 'nation'].includes(h)
  );
  const dateIdx = headers.findIndex((h) => ['date', 'created_at', 'submitted'].includes(h));
  const productIdx = headers.findIndex((h) => ['product', 'category'].includes(h));
  const companyIdx = headers.findIndex((h) => ['company', 'bank', 'institution'].includes(h));
  const idIdx = headers.findIndex((h) => ['id', 'complaint_id'].includes(h));
  const impactIdx = headers.findIndex((h) => ['impact', 'amount', 'usd'].includes(h));

  const parsed: ComplaintItem[] = [];

  for (let r = 1; r < lines.length; r++) {
    const cols = splitCsvLine(lines[r]);
    const quote = (cols[quoteIdx] ?? '').trim();
    if (!quote) continue;

    const product = (productIdx >= 0 ? cols[productIdx] : '') || 'Checking / Savings';
    const companyType = (companyIdx >= 0 ? cols[companyIdx] : '') || 'Financial Institution';
    const rawDate = dateIdx >= 0 ? cols[dateIdx] : '';
    const date = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
      ? rawDate
      : new Date(Date.now() - r * 86_400_000).toISOString().split('T')[0];

    const rawState = stateIdx >= 0 ? (cols[stateIdx] ?? '').trim().toUpperCase() : '';
    const state = VALID_US_STATES.has(rawState) ? rawState : undefined;

    let rawCountry = countryIdx >= 0 ? (cols[countryIdx] ?? '').trim().toUpperCase() : '';
    if (rawCountry === 'UK') rawCountry = 'GB';
    if (rawCountry === 'USA') rawCountry = 'US';
    const country = VALID_COUNTRIES.has(rawCountry) ? rawCountry : undefined;

    const classification = classifyNarrativeHeuristic(quote, product);
    const parsedImpact = impactIdx >= 0 ? Number(cols[impactIdx]?.replace(/[^0-9.]/g, '')) : NaN;

    parsed.push({
      id: (idIdx >= 0 ? cols[idIdx] : '') || `CSV-${100 + r}`,
      product,
      companyType,
      date,
      state,
      country,
      severity: classification.severity,
      themeId: classification.themeId,
      title: classification.title,
      summary: classification.summary,
      quote,
      financialImpactUsd: Number.isFinite(parsedImpact) && parsedImpact > 0 ? parsedImpact : 350,
      responseTimeDays: 14,
    });
  }

  return parsed;
}
