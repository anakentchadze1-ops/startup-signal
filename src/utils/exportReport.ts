import { ComplaintItem, EvaluationSample, THEMES } from '../data/complaints.ts';
import { Language, translations } from '../i18n/translations.ts';

/**
 * Generates and downloads a clean Markdown intelligence report.
 * Strictly never accesses or embeds any API keys or credentials.
 */
export function downloadIntelligenceReport(params: {
  lang: Language;
  complaints: ComplaintItem[];
  evaluationSamples: EvaluationSample[];
}) {
  const { lang, complaints, evaluationSamples } = params;
  const t = translations[lang];

  const matchCount = evaluationSamples.filter((s) => s.humanLabel === s.agentLabel).length;
  const accuracyPct = evaluationSamples.length > 0 ? ((matchCount / evaluationSamples.length) * 100).toFixed(1) : '0.0';
  const highSeverityCount = complaints.filter((c) => c.severity === 'critical' || c.severity === 'high').length;
  const generatedAt = new Date().toISOString().split('T')[0];

  const lines: string[] = [
    `# ${t.brand} — ${lang === 'ka' ? 'მომხმარებელთა საჩივრების ანალიტიკური რეპორტი' : 'Consumer Complaint Intelligence Report'}`,
    ``,
    `> ${t.sampleNotice} | ${generatedAt}`,
    `> ${t.footer.privacyNote}`,
    ``,
    `## ${lang === 'ka' ? 'ძირითადი მაჩვენებლები' : 'Key Performance Indicators'}`,
    `- **${t.kpis.totalComplaints}**: ${complaints.length}`,
    `- **${t.kpis.highSeverity}**: ${highSeverityCount}`,
    `- **${t.kpis.activeThemes}**: ${THEMES.length}`,
    `- **${t.kpis.agentAccuracy}**: ${accuracyPct}% (${matchCount}/${evaluationSamples.length})`,
    ``,
    `## ${t.radar.themesHeading}`,
  ];

  for (const theme of THEMES) {
    const matching = complaints.filter((c) => c.themeId === theme.id);
    const totalImpact = matching.reduce((acc, item) => acc + item.financialImpactUsd, 0);
    lines.push(
      `### ${theme.name[lang]} (${matching.length} ${t.radar.themeCard.complaintsCount} · ~$${totalImpact.toLocaleString()})`,
      `- **${t.radar.themeCard.insightLabel}**: ${theme.insight[lang]}`,
      `- **${t.radar.themeCard.actionLabel}**: ${theme.recommendation[lang]}`,
      ``
    );
    if (matching[0]) {
      lines.push(`  - *Representative English Quote (${matching[0].id})*: "${matching[0].quote}"`, ``);
    }
  }

  lines.push(`## ${t.evaluation.title}`);
  lines.push(`| Sample | Complaint | Human Label | Agent Label | Match |`);
  lines.push(`| --- | --- | --- | --- | --- |`);
  for (const s of evaluationSamples) {
    const matched = s.humanLabel === s.agentLabel ? 'Match' : 'Mismatch';
    lines.push(`| ${s.sampleId} | ${s.complaintId} | ${s.humanLabel} | ${s.agentLabel} | ${matched} |`);
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `civicradar-report-${lang}-${generatedAt}.md`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
