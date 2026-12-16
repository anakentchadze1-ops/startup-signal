import { ComplaintItem, SeverityLevel, THEMES, ThemeId } from '../data/complaints.ts';
import { Language } from '../i18n/translations.ts';

export interface ClassificationResult {
  themeId: ThemeId;
  severity: SeverityLevel;
  title: { en: string; ka: string };
  summary: { en: string; ka: string };
  confidence: number;
  mode: 'gemini' | 'heuristic';
}

export interface AgentAnswer {
  answer: string;
  citedComplaintIds: string[];
  mode: 'gemini' | 'heuristic';
}

const KEYWORD_RULES: Array<{ themeId: ThemeId; terms: string[]; weight: number }> = [
  {
    themeId: 'hidden-fees',
    terms: ['overdraft', 'fee', 'nsf', 'reordered', 'hidden', 'maintenance', 'interest', 'backdated', 'charge'],
    weight: 1.2,
  },
  {
    themeId: 'p2p-fraud',
    terms: ['p2p', 'zelle', 'venmo', 'cashapp', 'froze', 'frozen', 'locked', 'scam', 'spoofed', 'impersonated', 'transfer'],
    weight: 1.3,
  },
  {
    themeId: 'dispute-delays',
    terms: ['dispute', 'chargeback', 'unauthorized', 'provisional', 'police report', 'cancelled', 'portal', 'reversed'],
    weight: 1.25,
  },
  {
    themeId: 'credit-reporting',
    terms: ['credit', 'bureau', 'equifax', 'experian', 'transunion', 'past due', 'delinquency', 'collection', 'identity theft', 'score'],
    weight: 1.3,
  },
  {
    themeId: 'loan-servicing',
    terms: ['mortgage', 'escrow', 'principal', 'suspense', 'servicer', 'payoff', 'auto loan', 'forbearance', 'property tax'],
    weight: 1.3,
  },
];

export function classifyNarrativeHeuristic(narrative: string, product: string): ClassificationResult {
  const lower = `${narrative} ${product}`.toLowerCase();

  let bestTheme: ThemeId = 'hidden-fees';
  let bestScore = -1;

  for (const rule of KEYWORD_RULES) {
    let score = 0;
    for (const term of rule.terms) {
      if (lower.includes(term)) {
        score += rule.weight;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestTheme = rule.themeId;
    }
  }

  let severity: SeverityLevel = 'medium';
  if (/froze|frozen|drained|vanished|triple|foreclosure|identity theft|\$[2-9],\d{3}/.test(lower)) {
    severity = 'critical';
  } else if (/police|90 days|suspense|escrow|reversed|payoff|delinquency|\$\d{3,4}/.test(lower)) {
    severity = 'high';
  } else if (/cancelled|gym|statement/.test(lower)) {
    severity = 'low';
  }

  const theme = THEMES.find((t) => t.id === bestTheme) ?? THEMES[0];
  const confidence = Math.min(0.96, Math.max(0.74, 0.72 + bestScore * 0.06));

  return {
    themeId: bestTheme,
    severity,
    title: {
      en: `New ${product} Signal — ${theme.shortLabel.en}`,
      ka: `ახალი სიგნალი (${product}) — ${theme.shortLabel.ka}`,
    },
    summary: {
      en: `Heuristic classifier routed this narrative to ${theme.name.en} with ${severity} priority.`,
      ka: `ევრისტიკულმა ანალიზმა საჩივარი დააკლასიფიცირა თემაში „${theme.shortLabel.ka}“ (${severity}).`,
    },
    confidence,
    mode: 'heuristic',
  };
}

export function answerQuestionHeuristic(
  question: string,
  complaints: ComplaintItem[],
  lang: Language
): AgentAnswer {
  const q = question.toLowerCase();

  // Compute live statistics from current complaints array
  const byTheme = THEMES.map((theme) => {
    const items = complaints.filter((c) => c.themeId === theme.id);
    const totalImpact = items.reduce((sum, item) => sum + item.financialImpactUsd, 0);
    const criticalOrHigh = items.filter((i) => i.severity === 'critical' || i.severity === 'high').length;
    return { theme, items, totalImpact, criticalOrHigh };
  }).sort((a, b) => b.totalImpact - a.totalImpact);

  // Match question intent
  let focus = byTheme[0];
  if (/p2p|scam|froze|freeze|wallet|transfer|თაღლით|გაყინვ|p2p/.test(q)) {
    focus = byTheme.find((t) => t.theme.id === 'p2p-fraud') ?? focus;
  } else if (/fee|overdraft|hidden|საკომისი|ოვერდრაფტ|ფარულ/.test(q)) {
    focus = byTheme.find((t) => t.theme.id === 'hidden-fees') ?? focus;
  } else if (/dispute|chargeback|unauthorized|დავ|ჩარჯბექ/.test(q)) {
    focus = byTheme.find((t) => t.theme.id === 'dispute-delays') ?? focus;
  } else if (/credit|bureau|loan|escrow|mortgage|საკრედიტ|სესხ|იპოთეკ|ესქროუ/.test(q)) {
    const credit = byTheme.find((t) => t.theme.id === 'credit-reporting');
    const loan = byTheme.find((t) => t.theme.id === 'loan-servicing');
    if (credit && loan && /compare|შეადარ|vs/.test(q)) {
      const cited = [credit.items[0]?.id, loan.items[0]?.id].filter(Boolean) as string[];
      if (lang === 'ka') {
        return {
          answer: `საკრედიტო ბიუროს შეცდომები (${credit.items.length} საჩივარი, $${credit.totalImpact.toLocaleString()} გავლენა) ძირითადად დაფარული დავალიანების დაგვიანებულ განახლებას ეხება, რაც მომხმარებლებს იპოთეკის განაკვეთს უძვირებს. სესხების მომსახურების ხარვეზებს (${loan.items.length} საჩივარი, $${loan.totalImpact.toLocaleString()}) კი ყველაზე მაღალი ფინანსური ზიანი მოაქვს ესქროუს მოულოდნელი ზრდისა და ძირითადი თანხის დროებით ანგარიშზე გატარების გამო.`,
          citedComplaintIds: cited,
          mode: 'heuristic',
        };
      }
      return {
        answer: `Credit Reporting Errors (${credit.items.length} cases, $${credit.totalImpact.toLocaleString()} est. impact) center on delayed payoff updates and duplicate collection tradelines that block refinancing. By contrast, Loan Servicing (${loan.items.length} cases, $${loan.totalImpact.toLocaleString()}) carries the largest dollar shock—driven by unitemized escrow increases and principal curtailments trapped in suspense accounts.`,
        citedComplaintIds: cited,
        mode: 'heuristic',
      };
    }
    focus = /mortgage|escrow|loan|სესხ|იპოთეკ|ესქროუ/.test(q) ? loan ?? focus : credit ?? focus;
  }

  const citedIds = focus.items.slice(0, 2).map((c) => c.id);

  if (lang === 'ka') {
    return {
      answer: `თემა „${focus.theme.name.ka}“ აერთიანებს ${focus.items.length} საჩივარს (${focus.criticalOrHigh} მაღალი/კრიტიკული სიმძიმით) და დაახლოებით $${focus.totalImpact.toLocaleString()} ფინანსურ გავლენას. ${focus.theme.insight.ka} რეკომენდებული ნაბიჯი: ${focus.theme.recommendation.ka}`,
      citedComplaintIds: citedIds,
      mode: 'heuristic',
    };
  }

  return {
    answer: `"${focus.theme.name.en}" spans ${focus.items.length} complaints (${focus.criticalOrHigh} high or critical severity) totaling ~$${focus.totalImpact.toLocaleString()} in consumer financial impact. ${focus.theme.insight.en} Recommended action: ${focus.theme.recommendation.en}`,
    citedComplaintIds: citedIds,
    mode: 'heuristic',
  };
}
