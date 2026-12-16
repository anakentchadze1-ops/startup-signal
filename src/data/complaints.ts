export type ThemeId =
  | 'hidden-fees'
  | 'dispute-delays'
  | 'p2p-fraud'
  | 'credit-reporting'
  | 'loan-servicing';

export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low';

export interface ThemeMeta {
  id: ThemeId;
  emoji: string;
  name: { en: string; ka: string };
  shortLabel: { en: string; ka: string };
  startupIdea: { en: string; ka: string };
  colorKey: 'coral' | 'violet' | 'sky' | 'amber' | 'mint';
  photo: string;
  insight: { en: string; ka: string };
  recommendation: { en: string; ka: string };
}

export interface ComplaintItem {
  id: string;
  product: string;
  companyType: string;
  date: string;
  state?: string;
  country?: string;
  severity: SeverityLevel;
  themeId: ThemeId;
  title: { en: string; ka: string };
  summary: { en: string; ka: string };
  quote: string; // Always stays in English per specification
  financialImpactUsd: number;
  responseTimeDays: number;
}

export interface EvaluationSample {
  sampleId: string;
  complaintId: string;
  snippet: string; // English quote excerpt
  humanLabel: ThemeId;
  agentLabel: ThemeId;
  confidence: number;
  rationale: { en: string; ka: string };
}

export const SEVERITY_EMOJI: Record<SeverityLevel, string> = {
  critical: '😡',
  high: '😤',
  medium: '😕',
  low: '🙂',
};

export const SEVERITY_PERCENT: Record<SeverityLevel, number> = {
  critical: 96,
  high: 76,
  medium: 50,
  low: 25,
};

export const PHOTOS = {
  frustratedLaptop: '/src/assets/images/hero_frustrated_laptop_1797422327282.jpg',
  fintechCity: '/src/assets/images/hero_fintech_city_1797422328451.jpg',
  startupTeam: '/src/assets/images/hero_startup_team_1797422328360.jpg',
  digitalBanking: '/src/assets/images/feature_digital_banking_1797422328859.jpg',
  analyticsReview: '/src/assets/images/feature_analytics_review_1797422328348.jpg',
  leadAnalyst: '/src/assets/images/avatar_lead_analyst_1797422329309.jpg',
} as const;

export const THEMES: ThemeMeta[] = [
  {
    id: 'hidden-fees',
    emoji: '💸',
    name: {
      en: 'Hidden Overdraft & Fees',
      ka: 'ფარული ოვერდრაფტი და ჯარიმები',
    },
    shortLabel: { en: 'Hidden Fees', ka: 'ფარული საკომისიო' },
    startupIdea: {
      en: '24h Grace Buffer & Real-Time Balance Guard',
      ka: '24-საათიანი ბუფერი და ბალანსის მცველი',
    },
    colorKey: 'coral',
    photo: PHOTOS.frustratedLaptop,
    insight: {
      en: 'Reordered charges trigger stacked $35 overdraft fees before alerts fire.',
      ka: 'გადალაგებული ტრანზაქციები იწვევს მრავალჯერად $35 ჯარიმას.',
    },
    recommendation: {
      en: 'Add a 24-hour overdraft grace buffer.',
      ka: 'დაამატეთ 24-საათიანი საშეღავათო პერიოდი.',
    },
  },
  {
    id: 'dispute-delays',
    emoji: '🛡️',
    name: {
      en: 'Unauthorized Charges & Disputes',
      ka: 'სადავო ჩამოჭრა და დაგვიანება',
    },
    shortLabel: { en: 'Dispute Delays', ka: 'დავების დაყოვნება' },
    startupIdea: {
      en: 'Instant Evidence Locker & Auto-Escalation',
      ka: 'მტკიცებულებების სწრაფი ესკალაცია',
    },
    colorKey: 'violet',
    photo: PHOTOS.digitalBanking,
    insight: {
      en: 'Automated denials reverse provisional credits without reading proof.',
      ka: 'ავტომატური უარი აუქმებს კრედიტს დოკუმენტების გარეშე.',
    },
    recommendation: {
      en: 'Escalate fraud claims over $250 to humans.',
      ka: 'გადაამისამართეთ $250+ დავები ოპერატორთან.',
    },
  },
  {
    id: 'p2p-fraud',
    emoji: '🔒',
    name: {
      en: 'P2P Scams & Account Freezes',
      ka: 'P2P თაღლითობა და გაყინვა',
    },
    shortLabel: { en: 'P2P & Freezes', ka: 'P2P და გაყინვა' },
    startupIdea: {
      en: 'Recipient Trust Check & 72h Unfreeze SLA',
      ka: 'მიმღების შემოწმება და 72-სთ განბლოკვა',
    },
    colorKey: 'sky',
    photo: PHOTOS.fintechCity,
    insight: {
      en: 'Instant scam rails meet multi-week freezes on rent transfers.',
      ka: 'თაღლითობა და ქირის თანხის კვირებით დაბლოკვა.',
    },
    recommendation: {
      en: 'Show recipient verification prompts before instant send.',
      ka: 'ჩართეთ მიმღების დადასტურება გადარიცხვამდე.',
    },
  },
  {
    id: 'credit-reporting',
    emoji: '📉',
    name: {
      en: 'Credit Bureau Reporting Errors',
      ka: 'საკრედიტო ბიუროს შეცდომები',
    },
    shortLabel: { en: 'Credit Errors', ka: 'საკრედიტო შეცდომა' },
    startupIdea: {
      en: '5-Day Payoff Sync Across All Bureaus',
      ka: 'ბიუროებთან 5-დღიანი ავტო-სინქრონი',
    },
    colorKey: 'amber',
    photo: PHOTOS.analyticsReview,
    insight: {
      en: 'Settled balances stay marked past-due for 60+ days.',
      ka: 'დაფარული სესხები 60+ დღე კვლავ დავალიანებად ჩანს.',
    },
    recommendation: {
      en: 'Sync payoff webhooks within 5 business days.',
      ka: 'გაგზავნეთ დაფარვის სტატუსი 5 სამუშაო დღეში.',
    },
  },
  {
    id: 'loan-servicing',
    emoji: '🏠',
    name: {
      en: 'Loan & Escrow Misapplication',
      ka: 'სესხის და ესქროუს ხარვეზები',
    },
    shortLabel: { en: 'Loan Servicing', ka: 'სესხის მომსახურება' },
    startupIdea: {
      en: 'One-Tap Principal Pay & Escrow Preview',
      ka: 'ძირის ერთი შეხებით დაფარვა და ესქროუ',
    },
    colorKey: 'mint',
    photo: PHOTOS.startupTeam,
    insight: {
      en: 'Extra principal lands in suspense while escrow jumps without notice.',
      ka: 'დამატებითი გადახდები იბლოკება და ესქროუ იზრდება.',
    },
    recommendation: {
      en: 'Enable direct principal-only autopay toggles.',
      ka: 'დაუშვით ძირითადი თანხის პირდაპირი დაფარვა.',
    },
  },
];

export interface UsStateTile {
  code: string;
  name: string;
  row: number;
  col: number;
}

// Classic 11x8 US tile-grid coordinates (50 states + DC)
export const US_STATE_TILES: UsStateTile[] = [
  { code: 'AK', name: 'Alaska', row: 0, col: 0 },
  { code: 'ME', name: 'Maine', row: 0, col: 10 },
  { code: 'WI', name: 'Wisconsin', row: 1, col: 5 },
  { code: 'VT', name: 'Vermont', row: 1, col: 9 },
  { code: 'NH', name: 'New Hampshire', row: 1, col: 10 },
  { code: 'WA', name: 'Washington', row: 2, col: 0 },
  { code: 'ID', name: 'Idaho', row: 2, col: 1 },
  { code: 'MT', name: 'Montana', row: 2, col: 2 },
  { code: 'ND', name: 'North Dakota', row: 2, col: 3 },
  { code: 'MN', name: 'Minnesota', row: 2, col: 4 },
  { code: 'IL', name: 'Illinois', row: 2, col: 5 },
  { code: 'MI', name: 'Michigan', row: 2, col: 6 },
  { code: 'NY', name: 'New York', row: 2, col: 8 },
  { code: 'MA', name: 'Massachusetts', row: 2, col: 9 },
  { code: 'RI', name: 'Rhode Island', row: 2, col: 10 },
  { code: 'OR', name: 'Oregon', row: 3, col: 0 },
  { code: 'NV', name: 'Nevada', row: 3, col: 1 },
  { code: 'WY', name: 'Wyoming', row: 3, col: 2 },
  { code: 'SD', name: 'South Dakota', row: 3, col: 3 },
  { code: 'IA', name: 'Iowa', row: 3, col: 4 },
  { code: 'IN', name: 'Indiana', row: 3, col: 5 },
  { code: 'OH', name: 'Ohio', row: 3, col: 6 },
  { code: 'PA', name: 'Pennsylvania', row: 3, col: 7 },
  { code: 'NJ', name: 'New Jersey', row: 3, col: 8 },
  { code: 'CT', name: 'Connecticut', row: 3, col: 9 },
  { code: 'CA', name: 'California', row: 4, col: 0 },
  { code: 'UT', name: 'Utah', row: 4, col: 1 },
  { code: 'CO', name: 'Colorado', row: 4, col: 2 },
  { code: 'NE', name: 'Nebraska', row: 4, col: 3 },
  { code: 'MO', name: 'Missouri', row: 4, col: 4 },
  { code: 'KY', name: 'Kentucky', row: 4, col: 5 },
  { code: 'WV', name: 'West Virginia', row: 4, col: 6 },
  { code: 'VA', name: 'Virginia', row: 4, col: 7 },
  { code: 'MD', name: 'Maryland', row: 4, col: 8 },
  { code: 'DE', name: 'Delaware', row: 4, col: 9 },
  { code: 'AZ', name: 'Arizona', row: 5, col: 1 },
  { code: 'NM', name: 'New Mexico', row: 5, col: 2 },
  { code: 'KS', name: 'Kansas', row: 5, col: 3 },
  { code: 'AR', name: 'Arkansas', row: 5, col: 4 },
  { code: 'TN', name: 'Tennessee', row: 5, col: 5 },
  { code: 'NC', name: 'North Carolina', row: 5, col: 6 },
  { code: 'SC', name: 'South Carolina', row: 5, col: 7 },
  { code: 'DC', name: 'District of Columbia', row: 5, col: 8 },
  { code: 'OK', name: 'Oklahoma', row: 6, col: 3 },
  { code: 'LA', name: 'Louisiana', row: 6, col: 4 },
  { code: 'MS', name: 'Mississippi', row: 6, col: 5 },
  { code: 'AL', name: 'Alabama', row: 6, col: 6 },
  { code: 'GA', name: 'Georgia', row: 6, col: 7 },
  { code: 'HI', name: 'Hawaii', row: 7, col: 0 },
  { code: 'TX', name: 'Texas', row: 7, col: 3 },
  { code: 'FL', name: 'Florida', row: 7, col: 7 },
];

export const VALID_US_STATES = new Set(US_STATE_TILES.map((s) => s.code));

export interface WorldCountryTile {
  code: string;
  name: string;
  flag: string;
  row: number;
  col: number;
}

// 19x11 World Tile-Grid (79 countries): Americas left, Europe & Africa center, Asia & Oceania right
export const WORLD_COUNTRY_TILES: WorldCountryTile[] = [
  // Row 0 — Far North Europe
  { code: 'IS', name: 'Iceland', flag: '🇮🇸', row: 0, col: 5 },
  { code: 'NO', name: 'Norway', flag: '🇳🇴', row: 0, col: 7 },
  { code: 'SE', name: 'Sweden', flag: '🇸🇪', row: 0, col: 8 },
  { code: 'FI', name: 'Finland', flag: '🇫🇮', row: 0, col: 9 },

  // Row 1 — North America & North Europe
  { code: 'CA', name: 'Canada', flag: '🇨🇦', row: 1, col: 0 },
  { code: 'GL', name: 'Greenland', flag: '🇬🇱', row: 1, col: 3 },
  { code: 'IE', name: 'Ireland', flag: '🇮🇪', row: 1, col: 5 },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧', row: 1, col: 6 },
  { code: 'DK', name: 'Denmark', flag: '🇩🇰', row: 1, col: 7 },
  { code: 'EE', name: 'Estonia', flag: '🇪🇪', row: 1, col: 9 },
  { code: 'RU', name: 'Russia', flag: '🇷🇺', row: 1, col: 10 },

  // Row 2 — USA, Central Europe, Central Asia
  { code: 'US', name: 'United States', flag: '🇺🇸', row: 2, col: 0 },
  { code: 'FR', name: 'France', flag: '🇫🇷', row: 2, col: 6 },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱', row: 2, col: 7 },
  { code: 'DE', name: 'Germany', flag: '🇩🇪', row: 2, col: 8 },
  { code: 'PL', name: 'Poland', flag: '🇵🇱', row: 2, col: 9 },
  { code: 'UA', name: 'Ukraine', flag: '🇺🇦', row: 2, col: 10 },
  { code: 'KZ', name: 'Kazakhstan', flag: '🇰🇿', row: 2, col: 12 },
  { code: 'UZ', name: 'Uzbekistan', flag: '🇺🇿', row: 2, col: 13 },
  { code: 'MN', name: 'Mongolia', flag: '🇲🇳', row: 2, col: 14 },

  // Row 3 — Mexico/Caribbean, South/East Europe, Caucasus (GE), East Asia
  { code: 'MX', name: 'Mexico', flag: '🇲🇽', row: 3, col: 0 },
  { code: 'CU', name: 'Cuba', flag: '🇨🇺', row: 3, col: 2 },
  { code: 'DO', name: 'Dominican Rep.', flag: '🇩🇴', row: 3, col: 3 },
  { code: 'PT', name: 'Portugal', flag: '🇵🇹', row: 3, col: 5 },
  { code: 'ES', name: 'Spain', flag: '🇪🇸', row: 3, col: 6 },
  { code: 'CH', name: 'Switzerland', flag: '🇨🇭', row: 3, col: 7 },
  { code: 'CZ', name: 'Czechia', flag: '🇨🇿', row: 3, col: 8 },
  { code: 'AT', name: 'Austria', flag: '🇦🇹', row: 3, col: 9 },
  { code: 'RO', name: 'Romania', flag: '🇷🇴', row: 3, col: 10 },
  { code: 'GE', name: 'Georgia', flag: '🇬🇪', row: 3, col: 11 },
  { code: 'CN', name: 'China', flag: '🇨🇳', row: 3, col: 14 },
  { code: 'KR', name: 'South Korea', flag: '🇰🇷', row: 3, col: 16 },
  { code: 'JP', name: 'Japan', flag: '🇯🇵', row: 3, col: 17 },

  // Row 4 — Central America, Mediterranean & Caucasus, Taiwan
  { code: 'GT', name: 'Guatemala', flag: '🇬🇹', row: 4, col: 1 },
  { code: 'PA', name: 'Panama', flag: '🇵🇦', row: 4, col: 2 },
  { code: 'IT', name: 'Italy', flag: '🇮🇹', row: 4, col: 7 },
  { code: 'GR', name: 'Greece', flag: '🇬🇷', row: 4, col: 9 },
  { code: 'TR', name: 'Turkey', flag: '🇹🇷', row: 4, col: 10 },
  { code: 'AM', name: 'Armenia', flag: '🇦🇲', row: 4, col: 11 },
  { code: 'AZ', name: 'Azerbaijan', flag: '🇦🇿', row: 4, col: 12 },
  { code: 'TW', name: 'Taiwan', flag: '🇹🇼', row: 4, col: 16 },

  // Row 5 — Northern South America, North Africa, Middle East, South-East Asia
  { code: 'CO', name: 'Colombia', flag: '🇨🇴', row: 5, col: 2 },
  { code: 'VE', name: 'Venezuela', flag: '🇻🇪', row: 5, col: 3 },
  { code: 'MA', name: 'Morocco', flag: '🇲🇦', row: 5, col: 5 },
  { code: 'DZ', name: 'Algeria', flag: '🇩🇿', row: 5, col: 6 },
  { code: 'TN', name: 'Tunisia', flag: '🇹🇳', row: 5, col: 7 },
  { code: 'LY', name: 'Libya', flag: '🇱🇾', row: 5, col: 8 },
  { code: 'EG', name: 'Egypt', flag: '🇪🇬', row: 5, col: 9 },
  { code: 'IL', name: 'Israel', flag: '🇮🇱', row: 5, col: 11 },
  { code: 'IQ', name: 'Iraq', flag: '🇮🇶', row: 5, col: 12 },
  { code: 'IR', name: 'Iran', flag: '🇮🇷', row: 5, col: 13 },
  { code: 'PK', name: 'Pakistan', flag: '🇵🇰', row: 5, col: 14 },
  { code: 'MM', name: 'Myanmar', flag: '🇲🇲', row: 5, col: 15 },
  { code: 'VN', name: 'Vietnam', flag: '🇻🇳', row: 5, col: 16 },
  { code: 'PH', name: 'Philippines', flag: '🇵🇭', row: 5, col: 17 },

  // Row 6 — Brazil/Andes, West/East Africa, Gulf, India, Thailand/Malaysia
  { code: 'EC', name: 'Ecuador', flag: '🇪🇨', row: 6, col: 1 },
  { code: 'PE', name: 'Peru', flag: '🇵🇪', row: 6, col: 2 },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷', row: 6, col: 3 },
  { code: 'SN', name: 'Senegal', flag: '🇸🇳', row: 6, col: 5 },
  { code: 'GH', name: 'Ghana', flag: '🇬🇭', row: 6, col: 6 },
  { code: 'NG', name: 'Nigeria', flag: '🇳🇬', row: 6, col: 7 },
  { code: 'ET', name: 'Ethiopia', flag: '🇪🇹', row: 6, col: 10 },
  { code: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', row: 6, col: 11 },
  { code: 'AE', name: 'UAE', flag: '🇦🇪', row: 6, col: 12 },
  { code: 'IN', name: 'India', flag: '🇮🇳', row: 6, col: 14 },
  { code: 'TH', name: 'Thailand', flag: '🇹🇭', row: 6, col: 15 },
  { code: 'MY', name: 'Malaysia', flag: '🇲🇾', row: 6, col: 16 },

  // Row 7 — Central Africa & Maritime SE Asia
  { code: 'CD', name: 'DR Congo', flag: '🇨🇩', row: 7, col: 7 },
  { code: 'KE', name: 'Kenya', flag: '🇰🇪', row: 7, col: 10 },
  { code: 'SG', name: 'Singapore', flag: '🇸🇬', row: 7, col: 16 },
  { code: 'ID', name: 'Indonesia', flag: '🇮🇩', row: 7, col: 17 },

  // Row 8 — Southern Cone & Southern Africa
  { code: 'CL', name: 'Chile', flag: '🇨🇱', row: 8, col: 2 },
  { code: 'AR', name: 'Argentina', flag: '🇦🇷', row: 8, col: 3 },
  { code: 'AO', name: 'Angola', flag: '🇦🇴', row: 8, col: 8 },
  { code: 'TZ', name: 'Tanzania', flag: '🇹🇿', row: 8, col: 9 },

  // Row 9 — Madagascar & Oceania
  { code: 'MG', name: 'Madagascar', flag: '🇲🇬', row: 9, col: 10 },
  { code: 'AU', name: 'Australia', flag: '🇦🇺', row: 9, col: 16 },
  { code: 'NZ', name: 'New Zealand', flag: '🇳🇿', row: 9, col: 18 },

  // Row 10 — South Africa
  { code: 'ZA', name: 'South Africa', flag: '🇿🇦', row: 10, col: 8 },
];

export const VALID_COUNTRIES = new Set(WORLD_COUNTRY_TILES.map((c) => c.code));

export const INITIAL_COMPLAINTS: ComplaintItem[] = [
  {
    id: 'CFPB-101',
    product: 'Checking / Savings',
    companyType: 'National Retail Bank',
    date: '2026-12-09',
    state: 'CA',
    country: 'US',
    severity: 'critical',
    themeId: 'hidden-fees',
    title: {
      en: 'Triple overdraft fee after morning direct deposit',
      ka: 'სამმაგი ოვერდრაფტის ჯარიმა დილის ხელფასის ჩარიცხვის შემდეგ',
    },
    summary: {
      en: 'Three debit purchases were reordered ahead of a posted payroll deposit, triggering $105 in stacked overdraft fees.',
      ka: 'სამი ბარათით გადახდა გატარდა ჩარიცხულ ხელფასზე ადრე, რამაც $105 ოდენობის ჯარიმა გამოიწვია.',
    },
    quote:
      'My payroll direct deposit cleared at 6:00 AM, yet the bank reordered three coffee and grocery charges from the previous evening to charge me three separate $35 overdraft fees.',
    financialImpactUsd: 105,
    responseTimeDays: 11,
  },
  {
    id: 'CFPB-102',
    product: 'Digital Wallet / P2P',
    companyType: 'Neobank & P2P App',
    date: '2026-12-08',
    state: 'NY',
    country: 'US',
    severity: 'critical',
    themeId: 'p2p-fraud',
    title: {
      en: 'Account frozen for 19 days after rent transfer',
      ka: 'ანგარიშის 19-დღიანი გაყინვა ქირის გადარიცხვის შემდეგ',
    },
    summary: {
      en: 'Automated compliance lock froze $2,400 needed for rent with zero live support escalation path.',
      ka: 'ავტომატურმა ფილტრმა გაყინა ქირისთვის განკუთვნილი $2,400 ოპერატორთან დაკავშირების შესაძლებლობის გარეშე.',
    },
    quote:
      'I tried to send my monthly rent of $2,400 to my landlord of two years and the app immediately froze my entire balance for 19 days with only automated chatbot replies.',
    financialImpactUsd: 2400,
    responseTimeDays: 19,
  },
  {
    id: 'CFPB-103',
    product: 'Credit Card',
    companyType: 'Major Card Issuer',
    date: '2026-12-07',
    state: 'TX',
    country: 'GE',
    severity: 'high',
    themeId: 'dispute-delays',
    title: {
      en: 'Provisional credit clawed back despite police report',
      ka: 'დროებითი კრედიტის გაუქმება პოლიციის ოქმის მიუხედავად',
    },
    summary: {
      en: 'Issuer closed a $1,280 card-not-present fraud claim using generic merchant IP data without reviewing attached proof.',
      ka: 'ბანკმა დახურა $1,280 თაღლითობის დავა მტკიცებულებების განხილვის გარეშე.',
    },
    quote:
      'Someone used my card number in another state while I was at work, and even after I uploaded my police report and employer timecard, the bank reversed my $1,280 credit.',
    financialImpactUsd: 1280,
    responseTimeDays: 28,
  },
  {
    id: 'CFPB-104',
    product: 'Credit Reporting',
    companyType: 'Credit Bureau',
    date: '2026-12-06',
    state: 'FL',
    country: 'GB',
    severity: 'high',
    themeId: 'credit-reporting',
    title: {
      en: 'Paid medical collection still hurting mortgage rate',
      ka: 'დაფარული დავალიანება კვლავ აზიანებს იპოთეკის განაკვეთს',
    },
    summary: {
      en: 'Settled account from September still appears as unpaid past-due, dropping applicant score by 64 points.',
      ka: 'სექტემბერში დაფარული ანგარიში კვლავ დაუფარავად ჩანს და ქულას 64 პუნქტით ამცირებს.',
    },
    quote:
      'I received a zero-balance settlement letter in September, but the bureau still reports the account as 90 days past due and just cost me a lower mortgage rate lock.',
    financialImpactUsd: 1950,
    responseTimeDays: 34,
  },
  {
    id: 'CFPB-105',
    product: 'Mortgage',
    companyType: 'Mortgage Servicer',
    date: '2026-12-05',
    state: 'CA',
    country: 'DE',
    severity: 'high',
    themeId: 'loan-servicing',
    title: {
      en: 'Extra principal payment diverted to suspense account',
      ka: 'დამატებითი ძირითადი გადახდა დროებით ანგარიშზე გადამისამართდა',
    },
    summary: {
      en: 'Monthly $500 principal curtailment sat unapplied for 4 months while daily interest continued accruing.',
      ka: 'ყოველთვიური $500 დამატებითი გადახდა 4 თვე გამოუყენებელი დარჩა პროცენტის დარიცხვის ფონზე.',
    },
    quote:
      'Every month I paid an extra $500 clearly marked for principal reduction, yet the servicer parked it in a suspense holding account without lowering my loan balance.',
    financialImpactUsd: 2000,
    responseTimeDays: 22,
  },
  {
    id: 'CFPB-106',
    product: 'Checking / Savings',
    companyType: 'Regional Bank',
    date: '2026-12-04',
    state: 'IL',
    country: 'FR',
    severity: 'medium',
    themeId: 'hidden-fees',
    title: {
      en: 'Undisclosed maintenance fee on advertised free checking',
      ka: 'დაფარული მომსახურების საკომისიო უფასო პაკეტზე',
    },
    summary: {
      en: 'Monthly $15 paper statement and minimum-balance fees began after an unannounced terms change.',
      ka: 'პირობების შეუტყობინებელი ცვლილების შემდეგ ჩამოიჭრა $15 ყოველთვიური საკომისიო.',
    },
    quote:
      'I opened this checking account specifically because it promised zero monthly fees, and six months later they quietly started deducting $15 every cycle.',
    financialImpactUsd: 90,
    responseTimeDays: 9,
  },
  {
    id: 'CFPB-107',
    product: 'Digital Wallet / P2P',
    companyType: 'Neobank & P2P App',
    date: '2026-12-03',
    state: 'CA',
    country: 'US',
    severity: 'critical',
    themeId: 'p2p-fraud',
    title: {
      en: 'Spoofed bank fraud-desk text drained P2P wallet',
      ka: 'ბანკის სახელით გაგზავნილმა თაღლითურმა SMS-მა საფულე დააცარიელა',
    },
    summary: {
      en: 'Scammer impersonated fraud prevention using official bank caller ID; platform refused reimbursement.',
      ka: 'თაღლითმა ბანკის ნომრით ისარგებლა, პლატფორმამ კი თანხის დაბრუნებაზე უარი თქვა.',
    },
    quote:
      'The caller ID literally showed my bank name and asked me to verify a suspicious $900 transfer; within seconds $1,650 vanished through P2P and support blamed me.',
    financialImpactUsd: 1650,
    responseTimeDays: 16,
  },
  {
    id: 'CFPB-108',
    product: 'Auto Loan',
    companyType: 'Auto Finance Lender',
    date: '2026-12-02',
    state: 'GA',
    country: 'GE',
    severity: 'high',
    themeId: 'loan-servicing',
    title: {
      en: 'Auto loan payoff quote miscalculated by $640',
      ka: 'ავტოსესხის დაფარვის თანხა $640-ით ზედმეტად დაანგარიშდა',
    },
    summary: {
      en: 'Lender continued auto-debiting monthly installments after receiving full dealer payoff wire.',
      ka: 'სესხის სრული დაფარვის შემდეგ კრედიტორმა კვლავ ჩამოჭრა ყოველთვიური შენატანი.',
    },
    quote:
      'Even after my payoff wire cleared in full, the lender drafted two more automatic monthly payments and took six weeks to issue a partial refund.',
    financialImpactUsd: 640,
    responseTimeDays: 41,
  },
  {
    id: 'CFPB-109',
    product: 'Credit Card',
    companyType: 'Major Card Issuer',
    date: '2026-12-01',
    state: 'NY',
    country: 'GB',
    severity: 'medium',
    themeId: 'hidden-fees',
    title: {
      en: 'Deferred interest penalty triggered by $2 rounding gap',
      ka: 'გადავადებული პროცენტის ჯარიმა $2-იანი სხვაობის გამო',
    },
    summary: {
      en: 'Promotional 0% APR financing retroactively charged 29.99% interest over a tiny residual balance.',
      ka: '0%-იანი აქციის ბოლოს $2 ნაშთის გამო მომხმარებელს რეტროაქტიულად 29.99% პროცენტი დაერიცხა.',
    },
    quote:
      'I paid off $2,998 of a $3,000 promotional purchase before the deadline, and because $2 remained on the statement they billed me $485 in backdated interest.',
    financialImpactUsd: 485,
    responseTimeDays: 14,
  },
  {
    id: 'CFPB-110',
    product: 'Debt Collection',
    companyType: 'Collection Agency',
    date: '2026-11-29',
    state: 'OH',
    country: 'BR',
    severity: 'high',
    themeId: 'credit-reporting',
    title: {
      en: 'Duplicate collection tradeline from identity theft',
      ka: 'პირადობის მოპარვით შექმნილი დუბლირებული დავალიანება',
    },
    summary: {
      en: 'Same disputed utility debt sold twice and reported under two agency names simultaneously.',
      ka: 'სადავო დავალიანება ორჯერ გაიყიდა და ორი სააგენტოს სახელით აისახა საკრედიტო ისტორიაში.',
    },
    quote:
      'I filed an FTC identity theft affidavit months ago, yet two different collection agencies keep reporting the exact same fraudulent telecom bill on my credit file.',
    financialImpactUsd: 780,
    responseTimeDays: 31,
  },
  {
    id: 'CFPB-111',
    product: 'Credit Card',
    companyType: 'Travel & Airline Card',
    date: '2026-11-27',
    state: 'WA',
    country: 'CA',
    severity: 'medium',
    themeId: 'dispute-delays',
    title: {
      en: 'Cancelled flight chargeback stalled for 75 days',
      ka: 'გაუქმებული ფრენის ჩარჯბექი 75 დღეა გაჩერებულია',
    },
    summary: {
      en: 'Dispute portal repeatedly resets document upload status without assigning a case investigator.',
      ka: 'დავების პორტალი მუდმივად ანულებს ატვირთულ დოკუმენტებს გამომძიებლის დანიშვნის გარეშე.',
    },
    quote:
      'Every two weeks the dispute portal asks me to re-upload my airline cancellation email as if it were day one, keeping $890 tied up for over two months.',
    financialImpactUsd: 890,
    responseTimeDays: 75,
  },
  {
    id: 'CFPB-112',
    product: 'Mortgage',
    companyType: 'Mortgage Servicer',
    date: '2026-11-25',
    state: 'TX',
    country: 'JP',
    severity: 'high',
    themeId: 'loan-servicing',
    title: {
      en: 'Sudden $430/month escrow shortage hike with no breakdown',
      ka: 'ესქროუს გადასახადის მოულოდნელი $430-იანი ზრდა განმარტების გარეშე',
    },
    summary: {
      en: 'Escrow analysis doubled homeowner tax reserve estimate despite flat county property tax bill.',
      ka: 'უცვლელი ქონების გადასახადის მიუხედავად სერვის-პროვაიდერმა ესქროუს რეზერვი გააორმაგა.',
    },
    quote:
      'My county property taxes went up by only $80 for the entire year, yet the mortgage servicer jumped my monthly escrow payment by $430 without sending an itemized audit.',
    financialImpactUsd: 5160,
    responseTimeDays: 18,
  },
  {
    id: 'CFPB-113',
    product: 'Digital Wallet / P2P',
    companyType: 'Fintech Payment App',
    date: '2026-11-23',
    state: 'CA',
    country: 'IN',
    severity: 'medium',
    themeId: 'p2p-fraud',
    title: {
      en: 'Duplicate instant-transfer debit took 10 days to reverse',
      ka: 'ორმაგი მყისიერი ჩამოჭრის დაბრუნებას 10 დღე დასჭირდა',
    },
    summary: {
      en: 'Timeout glitch debited checking account twice for a single P2P transfer, triggering cascading late bills.',
      ka: 'სისტემურმა ხარვეზმა თანხა ორჯერ ჩამოჭრა ერთ გადარიცხვაზე.',
    },
    quote:
      'The transfer screen timed out and charged my linked checking account twice for $550, leaving me unable to pay my utility bill for ten days while support escalated.',
    financialImpactUsd: 550,
    responseTimeDays: 10,
  },
  {
    id: 'CFPB-114',
    product: 'Credit Reporting',
    companyType: 'Student Loan Servicer',
    date: '2026-11-20',
    state: 'MA',
    country: 'DE',
    severity: 'medium',
    themeId: 'credit-reporting',
    title: {
      en: 'Administrative forbearance wrongly flagged as 30-day late',
      ka: 'ადმინისტრაციული გადავადება შეცდომით აისახა ვადაგადაცილებად',
    },
    summary: {
      en: 'Approved processing pause appeared as missed payment on credit report during refinancing application.',
      ka: 'დამტკიცებული გადავადება საკრედიტო ბიუროში დაგვიანებად აისახა.',
    },
    quote:
      'I have written confirmation that my loans were placed in administrative forbearance during transfer, yet they reported a 30-day delinquency that sank my refi.',
    financialImpactUsd: 1120,
    responseTimeDays: 26,
  },
  {
    id: 'CFPB-115',
    product: 'Checking / Savings',
    companyType: 'Online Bank',
    date: '2026-11-18',
    state: 'CO',
    country: 'AU',
    severity: 'low',
    themeId: 'dispute-delays',
    title: {
      en: 'Cancelled gym subscription still billed via token update',
      ka: 'გაუქმებული აბონემენტი კვლავ ჩამოიჭრა განახლებული ტოკენით',
    },
    summary: {
      en: 'Card network auto-updater forwarded new replacement card digits to a cancelled merchant.',
      ka: 'ახალი ბარათის მონაცემები ავტომატურად გადაეცა გაუქმებულ სერვისს.',
    },
    quote:
      'I cancelled the gym membership in writing and even replaced my debit card, but the bank auto-updater gave them my new card number and kept paying them.',
    financialImpactUsd: 138,
    responseTimeDays: 12,
  },
];

// 10 benchmark samples comparing human expert labels vs. agent labels.
// 9 of 10 match initially -> live computed accuracy = 90.0% (never hardcoded!).
export const INITIAL_EVALUATION_SAMPLES: EvaluationSample[] = [
  {
    sampleId: 'EV-01',
    complaintId: 'CFPB-101',
    snippet: 'Bank reordered three coffee and grocery charges to charge three $35 overdraft fees.',
    humanLabel: 'hidden-fees',
    agentLabel: 'hidden-fees',
    confidence: 0.96,
    rationale: {
      en: 'Detected explicit overdraft reordering and unexpected $35 fee stacking.',
      ka: 'აღმოჩენილია ტრანზაქციების გადალაგება და $35 ოვერდრაფტის ჯარიმა.',
    },
  },
  {
    sampleId: 'EV-02',
    complaintId: 'CFPB-102',
    snippet: 'App froze $2,400 rent transfer for 19 days with only automated chatbot replies.',
    humanLabel: 'p2p-fraud',
    agentLabel: 'p2p-fraud',
    confidence: 0.94,
    rationale: {
      en: 'Matched instant P2P transfer hold and prolonged balance freeze signals.',
      ka: 'დაფიქსირდა P2P გადარიცხვის შეჩერება და ბალანსის ხანგრძლივი გაყინვა.',
    },
  },
  {
    sampleId: 'EV-03',
    complaintId: 'CFPB-103',
    snippet: 'Even after I uploaded my police report, the bank reversed my $1,280 fraud credit.',
    humanLabel: 'dispute-delays',
    agentLabel: 'dispute-delays',
    confidence: 0.95,
    rationale: {
      en: 'Identified unauthorized card charge dispute and provisional credit reversal.',
      ka: 'იდენტიფიცირდა თაღლითური ტრანზაქციის დავა და დროებითი კრედიტის გაუქმება.',
    },
  },
  {
    sampleId: 'EV-04',
    complaintId: 'CFPB-104',
    snippet: 'Received settlement letter in September, but bureau still reports 90 days past due.',
    humanLabel: 'credit-reporting',
    agentLabel: 'credit-reporting',
    confidence: 0.98,
    rationale: {
      en: 'High-confidence bureau reporting discrepancy after settled balance proof.',
      ka: 'მაღალი სიზუსტით დადგინდა საკრედიტო ბიუროს დაუახლებელი ჩანაწერი.',
    },
  },
  {
    sampleId: 'EV-05',
    complaintId: 'CFPB-105',
    snippet: 'Extra $500 marked for principal reduction was parked in a suspense holding account.',
    humanLabel: 'loan-servicing',
    agentLabel: 'loan-servicing',
    confidence: 0.93,
    rationale: {
      en: 'Principal curtailment misapplied to suspense holding account.',
      ka: 'ძირითადი თანხის გადახდა არასწორად გატარდა დროებით ანგარიშზე.',
    },
  },
  {
    sampleId: 'EV-06',
    complaintId: 'CFPB-107',
    snippet: 'Caller ID showed my bank name and $1,650 vanished through P2P; support blamed me.',
    humanLabel: 'p2p-fraud',
    agentLabel: 'p2p-fraud',
    confidence: 0.91,
    rationale: {
      en: 'Spoofed fraud-desk social engineering resulting in P2P outflow.',
      ka: 'ბანკის სახელით განხორციელებული P2P თაღლითობა.',
    },
  },
  {
    sampleId: 'EV-07',
    complaintId: 'CFPB-109',
    snippet: 'Because $2 remained on promotional balance they billed $485 in backdated interest.',
    humanLabel: 'hidden-fees',
    agentLabel: 'hidden-fees',
    confidence: 0.89,
    rationale: {
      en: 'Deferred interest surprise fee triggered by residual balance trap.',
      ka: 'ფარული რეტროაქტიული პროცენტის ჯარიმა მცირე ნაშთის გამო.',
    },
  },
  {
    sampleId: 'EV-08',
    complaintId: 'CFPB-111',
    snippet: 'Dispute portal resets document upload status, keeping $890 tied up for 75 days.',
    humanLabel: 'dispute-delays',
    agentLabel: 'dispute-delays',
    confidence: 0.92,
    rationale: {
      en: 'Stalled chargeback investigation workflow and repeated document loops.',
      ka: 'ჩარჯბექის დაყოვნებული განხილვა და დოკუმენტების განმეორებითი მოთხოვნა.',
    },
  },
  {
    sampleId: 'EV-09',
    complaintId: 'CFPB-114',
    snippet: 'Approved administrative forbearance reported as a 30-day delinquency on credit file.',
    humanLabel: 'credit-reporting',
    agentLabel: 'loan-servicing',
    confidence: 0.78,
    rationale: {
      en: 'Borderline case: Agent focused on loan forbearance terms; human prioritized credit bureau harm.',
      ka: 'საზღვრისპირა შემთხვევა: აგენტმა სესხის პირობებს მიანიჭა პრიორიტეტი, ექსპერტმა კი ბიუროს შეცდომას.',
    },
  },
  {
    sampleId: 'EV-10',
    complaintId: 'CFPB-112',
    snippet: 'Property taxes rose $80/yr yet servicer jumped monthly escrow payment by $430.',
    humanLabel: 'loan-servicing',
    agentLabel: 'loan-servicing',
    confidence: 0.95,
    rationale: {
      en: 'Escrow recalculation shock and mortgage payment servicing error.',
      ka: 'ესქროუს არასწორი გაანგარიშება და იპოთეკის გადახდის ზრდა.',
    },
  },
];
