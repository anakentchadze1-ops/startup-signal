import { useMemo, useState } from 'react';
import { ArrowUpRight, Globe2, X } from 'lucide-react';
import {
  ComplaintItem,
  SEVERITY_EMOJI,
  THEMES,
  ThemeId,
  US_STATE_TILES,
  VALID_COUNTRIES,
  VALID_US_STATES,
  WORLD_COUNTRY_TILES,
} from '../data/complaints.ts';
import { Language, translations } from '../i18n/translations.ts';

interface SignalMapProps {
  lang: Language;
  complaints: ComplaintItem[];
  variant?: 'full' | 'mini';
  onOpenFullMap?: () => void;
  onJumpToComplaint?: (complaintId: string) => void;
}

type MapMode = 'world' | 'usa';

const THEME_HEX: Record<ThemeId, { base: string; strong: string; chipBg: string; dot: string }> = {
  'hidden-fees': {
    base: '#FB7185',
    strong: '#FF3366',
    chipBg: 'bg-rose-500 text-white',
    dot: '#FF3366',
  },
  'dispute-delays': {
    base: '#A78BFA',
    strong: '#7C3AED',
    chipBg: 'bg-violet-600 text-white',
    dot: '#7C3AED',
  },
  'p2p-fraud': {
    base: '#38BDF8',
    strong: '#0284C7',
    chipBg: 'bg-sky-500 text-white',
    dot: '#0EA5E9',
  },
  'credit-reporting': {
    base: '#FACC15',
    strong: '#EAB308',
    chipBg: 'bg-[#E8FF00] text-slate-950',
    dot: '#EAB308',
  },
  'loan-servicing': {
    base: '#34D399',
    strong: '#059669',
    chipBg: 'bg-emerald-500 text-white',
    dot: '#10B981',
  },
};

const MEDALS = ['🥇', '🥈', '🥉'];

interface NormalizedTile {
  code: string;
  name: string;
  flag?: string;
  row: number;
  col: number;
}

export function SignalMap({
  lang,
  complaints,
  variant = 'full',
  onOpenFullMap,
  onJumpToComplaint,
}: SignalMapProps) {
  const t = translations[lang];
  const [mapMode, setMapMode] = useState<MapMode>('world');
  const [activeTheme, setActiveTheme] = useState<ThemeId | 'all'>('all');
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [hoveredDotId, setHoveredDotId] = useState<string | null>(null);

  const complaintsWithCountry = useMemo(
    () =>
      complaints.filter((c) => {
        const code = c.country?.trim().toUpperCase() ?? '';
        return VALID_COUNTRIES.has(code);
      }),
    [complaints]
  );

  const complaintsWithState = useMemo(
    () =>
      complaints.filter((c) => {
        const st = c.state?.trim().toUpperCase() ?? '';
        return VALID_US_STATES.has(st);
      }),
    [complaints]
  );

  const hasWorld = complaintsWithCountry.length > 0;
  const hasUsa = complaintsWithState.length > 0;

  // Gracefully resolve active mode based on available CSV/sample columns
  const effectiveMode: MapMode | null = !hasWorld && !hasUsa
    ? null
    : mapMode === 'world'
    ? hasWorld
      ? 'world'
      : 'usa'
    : hasUsa
    ? 'usa'
    : 'world';

  const modeComplaints = useMemo(() => {
    if (!effectiveMode) return [];
    const base = effectiveMode === 'world' ? complaintsWithCountry : complaintsWithState;
    if (activeTheme === 'all') return base;
    return base.filter((c) => c.themeId === activeTheme);
  }, [effectiveMode, complaintsWithCountry, complaintsWithState, activeTheme]);

  // Aggregate per tile code
  const regionStats = useMemo(() => {
    const map = new Map<
      string,
      {
        items: ComplaintItem[];
        topThemeId: ThemeId;
      }
    >();

    if (!effectiveMode) return map;

    for (const c of modeComplaints) {
      const code =
        effectiveMode === 'world'
          ? (c.country ?? '').trim().toUpperCase()
          : (c.state ?? '').trim().toUpperCase();
      const isValid =
        effectiveMode === 'world' ? VALID_COUNTRIES.has(code) : VALID_US_STATES.has(code);
      if (!isValid) continue;

      const entry = map.get(code) ?? { items: [], topThemeId: c.themeId };
      entry.items.push(c);
      map.set(code, entry);
    }

    for (const [, entry] of map) {
      const counts = new Map<ThemeId, number>();
      for (const item of entry.items) {
        counts.set(item.themeId, (counts.get(item.themeId) ?? 0) + 1);
      }
      let bestTheme = entry.items[0].themeId;
      let bestCount = -1;
      for (const [tid, cnt] of counts) {
        if (cnt > bestCount) {
          bestCount = cnt;
          bestTheme = tid;
        }
      }
      entry.topThemeId = bestTheme;
    }

    return map;
  }, [effectiveMode, modeComplaints]);

  const maxCount = useMemo(() => {
    let max = 1;
    for (const [, stat] of regionStats) {
      if (stat.items.length > max) max = stat.items.length;
    }
    return max;
  }, [regionStats]);

  const activeTiles: NormalizedTile[] = useMemo(() => {
    if (effectiveMode === 'world') {
      return WORLD_COUNTRY_TILES;
    }
    return US_STATE_TILES;
  }, [effectiveMode]);

  const hotspots = useMemo(() => {
    return Array.from(regionStats.entries())
      .map(([code, stat]) => {
        const meta = activeTiles.find((tile) => tile.code === code);
        return {
          code,
          flag: meta?.flag,
          name: meta?.name ?? code,
          count: stat.items.length,
          topTheme: THEMES.find((th) => th.id === stat.topThemeId) ?? THEMES[0],
        };
      })
      .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code))
      .slice(0, 3);
  }, [regionStats, activeTiles]);

  const timelineItems = useMemo(() => {
    return [...modeComplaints].sort((a, b) => a.date.localeCompare(b.date));
  }, [modeComplaints]);

  if (!effectiveMode) {
    return null;
  }

  const isWorld = effectiveMode === 'world';
  const isMini = variant === 'mini';

  const cols = isWorld ? 19 : 11;
  const rows = isWorld ? 11 : 8;
  const tileSize = isWorld ? 42 : 68;
  const tileGap = isWorld ? 6 : 10;
  const padX = 16;
  const padY = isWorld ? 22 : 16;
  const svgW = padX * 2 + cols * tileSize + (cols - 1) * tileGap;
  const svgH = padY * 2 + rows * tileSize + (rows - 1) * tileGap;
  const centerX = svgW / 2;
  const centerY = svgH / 2;
  const beamRadius = Math.hypot(svgW / 2, svgH / 2) * 0.92;

  const handleModeSwitch = (nextMode: MapMode) => {
    if (nextMode === effectiveMode) return;
    setMapMode(nextMode);
    setSelectedCode(null);
    setHoveredCode(null);
  };

  const getTileFill = (count: number, topThemeId?: ThemeId): string => {
    if (count === 0) return '#F1F5F9';
    const ratio = count / maxCount;
    if (activeTheme !== 'all') {
      return ratio > 0.65 ? THEME_HEX[activeTheme].strong : THEME_HEX[activeTheme].base;
    }
    if (ratio >= 0.75) return '#FF3366';
    if (ratio >= 0.45) return '#7C3AED';
    return topThemeId ? THEME_HEX[topThemeId].base : '#38BDF8';
  };

  const activeHoverMeta = hoveredCode
    ? activeTiles.find((tile) => tile.code === hoveredCode)
    : null;
  const activeHoverStat = hoveredCode ? regionStats.get(hoveredCode) : undefined;
  const activeHoverTheme = activeHoverStat
    ? THEMES.find((th) => th.id === activeHoverStat.topThemeId)
    : undefined;

  const selectedMeta = selectedCode
    ? activeTiles.find((tile) => tile.code === selectedCode)
    : null;
  const selectedItems = selectedCode ? regionStats.get(selectedCode)?.items ?? [] : [];

  return (
    <div className="relative overflow-hidden rounded-[2.25rem] border-2 border-slate-950 bg-white p-4 sm:p-7 sticker-shadow">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-slate-950 bg-[#E8FF00] text-slate-950 -rotate-3">
            <Globe2 className="h-5 w-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tighter text-slate-950 leading-none">
                {isMini ? t.polish.signalMap.miniTitle : t.polish.signalMap.title}
              </h2>
              <span className="rounded-lg border border-slate-950 bg-[#E8FF00]/80 px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-slate-950">
                {t.polish.signalMap.sampleLabel}
              </span>
            </div>
            <p className="mt-0.5 font-mono-num text-[11px] font-bold text-slate-500">
              {isWorld ? t.polish.signalMap.subtitleWorld : t.polish.signalMap.subtitleUsa}
            </p>
          </div>
        </div>

        {/* Colorful World | USA Switch + Top 3 Hotspot Medals */}
        <div className="flex flex-wrap items-center gap-2">
          {hasWorld && hasUsa && (
            <div
              role="group"
              aria-label="Map region toggle"
              className="inline-flex items-center rounded-2xl border-2 border-slate-950 bg-slate-100 p-1 shadow-[2px_3px_0px_#09090b]"
            >
              <button
                type="button"
                onClick={() => handleModeSwitch('world')}
                aria-pressed={isWorld}
                className={`rounded-xl px-3 py-1 text-xs font-extrabold transition-all whitespace-nowrap shrink-0 ${
                  isWorld
                    ? 'bg-gradient-to-r from-[#FF3366] via-violet-600 to-sky-500 text-white shadow-sm scale-[1.03]'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {t.polish.signalMap.worldTab}
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('usa')}
                aria-pressed={!isWorld}
                className={`rounded-xl px-3 py-1 text-xs font-extrabold transition-all whitespace-nowrap shrink-0 ${
                  !isWorld
                    ? 'bg-slate-950 text-[#E8FF00] shadow-sm scale-[1.03]'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {t.polish.signalMap.usaTab}
              </button>
            </div>
          )}

          {hotspots.map((spot, idx) => (
            <button
              key={spot.code}
              type="button"
              onClick={() => setSelectedCode(spot.code)}
              className="inline-flex items-center gap-1.5 rounded-2xl border-2 border-slate-950 bg-[#FAF9FF] px-3 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-[#E8FF00] transition-colors btn-joy"
            >
              <span className="text-base leading-none">{MEDALS[idx]}</span>
              {spot.flag && <span className="text-sm leading-none">{spot.flag}</span>}
              <span className="font-mono-num">{spot.code}</span>
              <span className="font-mono-num text-base font-extrabold text-violet-700">
                {spot.count}
              </span>
            </button>
          ))}

          {isMini && onOpenFullMap && (
            <button
              type="button"
              onClick={onOpenFullMap}
              className="inline-flex items-center gap-1 rounded-2xl border-2 border-slate-950 bg-violet-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-rose-500 transition-colors whitespace-nowrap shrink-0"
            >
              <span>{t.polish.signalMap.openFullBtn}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Theme Filter Chips */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveTheme('all')}
          className={`rounded-xl border-2 border-slate-950 px-3 py-1 text-xs font-extrabold transition-all whitespace-nowrap shrink-0 ${
            activeTheme === 'all'
              ? 'bg-slate-950 text-[#E8FF00]'
              : 'bg-white text-slate-950 hover:bg-slate-100'
          }`}
        >
          {t.polish.signalMap.allThemes}
        </button>

        {THEMES.map((theme) => {
          const isSelected = activeTheme === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => setActiveTheme(isSelected ? 'all' : theme.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-950 px-3 py-1 text-xs font-extrabold transition-all whitespace-nowrap shrink-0 ${
                isSelected
                  ? THEME_HEX[theme.id].chipBg
                  : 'bg-white text-slate-950 hover:bg-slate-50'
              }`}
            >
              <span>{theme.emoji}</span>
              <span>{theme.shortLabel[lang]}</span>
            </button>
          );
        })}
      </div>

      {/* Pure SVG World or USA Tile-Grid Map + Radar Sweep */}
      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
        <div
          className={`relative ${
            selectedCode && !isMini ? 'lg:col-span-8' : 'lg:col-span-12'
          } rounded-3xl border-2 border-slate-950 bg-[#FAF9FF] bg-grain p-3 sm:p-5`}
        >
          {/* Non-overlapping Status & Hover Info Bar */}
          <div className="mb-2 flex min-h-[34px] flex-wrap items-center justify-between gap-2">
            {isWorld ? (
              <button
                type="button"
                onClick={() => setSelectedCode('GE')}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-slate-950 bg-white px-2.5 py-1 text-[11px] font-extrabold text-slate-950 shadow-sm hover:bg-[#E8FF00] transition-colors shrink-0"
              >
                <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#FF3366] animate-ping" />
                <span>{t.polish.signalMap.georgiaPin}</span>
              </button>
            ) : (
              <span />
            )}

            {activeHoverMeta && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-slate-950 bg-[#E8FF00] px-3 py-1 text-xs font-extrabold text-slate-950 sticker-shadow animate-fade-up">
                {activeHoverMeta.flag && (
                  <span className="text-base leading-none">{activeHoverMeta.flag}</span>
                )}
                <span className="font-display text-sm">{activeHoverMeta.name}</span>
                <span className="rounded-md bg-slate-950 px-1.5 py-0.5 font-mono-num text-[11px] text-[#E8FF00]">
                  {activeHoverStat?.items.length ?? 0} {t.polish.signalMap.casesLabel}
                </span>
                {activeHoverTheme && (
                  <span>
                    {activeHoverTheme.emoji} {activeHoverTheme.shortLabel[lang]}
                  </span>
                )}
              </div>
            )}
          </div>

          <div key={effectiveMode} className="animate-map-morph">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full h-auto select-none overflow-visible"
              role="img"
              aria-label={isWorld ? t.polish.signalMap.worldTab : t.polish.signalMap.usaTab}
            >
              <defs>
                <linearGradient id="radarBeamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7C3AED" stopOpacity="0" />
                  <stop offset="100%" stopColor="#FF3366" stopOpacity="0.95" />
                </linearGradient>
                <radialGradient id="radarWedgeGrad" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#7C3AED" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#E8FF00" stopOpacity="0.22" />
                </radialGradient>
                <filter id="tileGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="0" dy="0" stdDeviation="4.5" floodColor="#7C3AED" floodOpacity="0.55" />
                </filter>
              </defs>

              {/* Tiles */}
              {activeTiles.map((tile) => {
                const x = padX + tile.col * (tileSize + tileGap);
                const y = padY + tile.row * (tileSize + tileGap);
                const cx = x + tileSize / 2;
                const cy = y + tileSize / 2;

                const stat = regionStats.get(tile.code);
                const count = stat?.items.length ?? 0;
                const isSelected = selectedCode === tile.code;
                const isHovered = hoveredCode === tile.code;
                const isGeorgiaCountry = isWorld && tile.code === 'GE';
                const isEmpty = count === 0;
                const fillColor = getTileFill(count, stat?.topThemeId);

                const angleDeg =
                  ((Math.atan2(cy - centerY, cx - centerX) * 180) / Math.PI + 360) % 360;
                const flashDelay = ((angleDeg / 360) * 6 - 6).toFixed(2);
                const textFill =
                  isEmpty
                    ? '#94A3B8'
                    : fillColor === '#EAB308' || fillColor === '#FACC15' || fillColor === '#34D399'
                    ? '#09090b'
                    : '#FFFFFF';

                const staggerDelay = isWorld
                  ? (tile.row + tile.col) * 16
                  : (tile.row + tile.col) * 26;

                return (
                  <g
                    key={`${effectiveMode}-${tile.code}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${tile.name} (${tile.code}): ${count}`}
                    onClick={() => setSelectedCode(isSelected ? null : tile.code)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedCode(isSelected ? null : tile.code);
                      }
                    }}
                    onMouseEnter={() => setHoveredCode(tile.code)}
                    onMouseLeave={() =>
                      setHoveredCode((prev) => (prev === tile.code ? null : prev))
                    }
                    onFocus={() => setHoveredCode(tile.code)}
                    style={{
                      transformOrigin: `${cx}px ${cy}px`,
                      animationDelay: `${staggerDelay}ms`,
                    }}
                    filter={isHovered || isSelected ? 'url(#tileGlow)' : undefined}
                    className="cursor-pointer outline-none animate-tile-pop transition-transform duration-200 hover:scale-115 focus:scale-115"
                  >
                    {/* Special Georgia 🇬🇪 highlight aura */}
                    {isGeorgiaCountry && (
                      <rect
                        x={x - 4}
                        y={y - 4}
                        width={tileSize + 8}
                        height={tileSize + 8}
                        rx={isWorld ? 13 : 16}
                        ry={isWorld ? 13 : 16}
                        fill="none"
                        stroke="#FF3366"
                        strokeWidth={2.5}
                        strokeDasharray="4 3"
                        className="pointer-events-none"
                      />
                    )}

                    <rect
                      x={x}
                      y={y}
                      width={tileSize}
                      height={tileSize}
                      rx={isWorld ? 10 : 14}
                      ry={isWorld ? 10 : 14}
                      fill={fillColor}
                      fillOpacity={isEmpty ? 0.5 : 1}
                      stroke={isSelected ? '#E8FF00' : isGeorgiaCountry ? '#FF3366' : '#09090b'}
                      strokeWidth={isSelected ? 3.5 : isGeorgiaCountry ? 2.8 : isEmpty ? 1.3 : 2.2}
                      style={{ transition: 'fill 320ms ease, fill-opacity 320ms ease' }}
                    />

                    {/* Radar sweep flash overlay */}
                    {!isEmpty && (
                      <rect
                        x={x}
                        y={y}
                        width={tileSize}
                        height={tileSize}
                        rx={isWorld ? 10 : 14}
                        ry={isWorld ? 10 : 14}
                        fill="#E8FF00"
                        pointerEvents="none"
                        style={{ animationDelay: `${flashDelay}s` }}
                        className="animate-tile-flash"
                      />
                    )}

                    <text
                      x={cx}
                      y={count > 0 ? (isWorld ? cy - 2 : cy - 4) : isWorld ? cy + 4 : cy + 5}
                      textAnchor="middle"
                      fill={textFill}
                      className={`font-mono-num font-extrabold pointer-events-none ${
                        isWorld ? 'text-[12px]' : 'text-[17px]'
                      }`}
                    >
                      {tile.code}
                    </text>

                    {count > 0 && (
                      <text
                        x={cx}
                        y={isWorld ? cy + 13 : cy + 18}
                        textAnchor="middle"
                        fill={textFill}
                        fillOpacity={0.95}
                        className={`font-mono-num font-extrabold pointer-events-none ${
                          isWorld ? 'text-[11px]' : 'text-[14px]'
                        }`}
                      >
                        {count}
                      </text>
                    )}

                    {/* Animated Pin on Georgia 🇬🇪 */}
                    {isGeorgiaCountry && (
                      <g
                        style={{ transformOrigin: `${cx}px ${y - 6}px` }}
                        className="pointer-events-none animate-pin-bob"
                      >
                        <circle
                          cx={cx}
                          cy={y - 11}
                          r={9.5}
                          fill="#FF3366"
                          stroke="#09090b"
                          strokeWidth="2"
                        />
                        <text
                          x={cx}
                          y={y - 7.5}
                          textAnchor="middle"
                          className="text-[10px] pointer-events-none"
                        >
                          🇬🇪
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Rotating Radar Sweep Line & Beam */}
              <g
                style={{ transformOrigin: `${centerX}px ${centerY}px` }}
                className="pointer-events-none animate-radar-sweep-6s"
              >
                <path
                  d={`M ${centerX} ${centerY} L ${centerX + beamRadius} ${centerY} A ${beamRadius} ${beamRadius} 0 0 0 ${
                    centerX + beamRadius * 0.866
                  } ${centerY - beamRadius * 0.5} Z`}
                  fill="url(#radarWedgeGrad)"
                />
                <line
                  x1={centerX}
                  y1={centerY}
                  x2={centerX + beamRadius}
                  y2={centerY}
                  stroke="url(#radarBeamGrad)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle
                  cx={centerX}
                  cy={centerY}
                  r="7"
                  fill="#09090b"
                  stroke="#E8FF00"
                  strokeWidth="3"
                />
              </g>
            </svg>
          </div>
        </div>

        {/* Selected Country or State Quotes Card */}
        {selectedCode && (
          <div
            className={`${
              isMini ? 'lg:col-span-12' : 'lg:col-span-4'
            } rounded-3xl border-2 border-slate-950 bg-[#E8FF00] p-4 sm:p-5 sticker-shadow animate-fade-up`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {selectedMeta?.flag && (
                  <span className="text-2xl leading-none">{selectedMeta.flag}</span>
                )}
                <span className="rounded-xl border-2 border-slate-950 bg-slate-950 px-2.5 py-0.5 font-mono-num text-base font-extrabold text-[#E8FF00]">
                  {selectedCode}
                </span>
                <span className="font-display text-lg font-extrabold text-slate-950">
                  {selectedMeta?.name ?? selectedCode}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCode(null)}
                aria-label={t.actions.close}
                className="rounded-xl border-2 border-slate-950 bg-white p-1 text-slate-950 hover:bg-rose-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {selectedItems.length === 0 ? (
              <p className="mt-4 font-mono-num text-xs font-extrabold text-slate-800">
                {t.polish.signalMap.emptyState} {selectedMeta?.name ?? selectedCode}
              </p>
            ) : (
              <div className="mt-3 space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {selectedItems.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border-2 border-slate-950 bg-white p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-xs font-extrabold text-violet-700">
                        {item.id} · {item.date}
                      </span>
                      <span className="text-base leading-none">
                        {SEVERITY_EMOJI[item.severity]}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs italic leading-relaxed text-slate-800">
                      “{item.quote}”
                    </p>
                    {onJumpToComplaint && (
                      <button
                        type="button"
                        onClick={() => onJumpToComplaint(item.id)}
                        className="mt-2 inline-flex items-center gap-1 text-[11px] font-extrabold text-rose-600 hover:underline"
                      >
                        <span>{item.id}</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Colorful Timeline Strip */}
      <div className="mt-5 rounded-2xl border-2 border-slate-950 bg-[#FAF9FF] px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <span className="font-mono-num text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
            {t.polish.signalMap.timeline}
          </span>
          {timelineItems.length > 0 && (
            <span className="font-mono-num text-[11px] font-bold text-slate-500">
              {timelineItems[0].date} → {timelineItems[timelineItems.length - 1].date}
            </span>
          )}
        </div>

        <div className="relative flex items-center justify-between gap-1.5 py-2 overflow-x-auto">
          <div className="pointer-events-none absolute inset-x-2 top-1/2 h-0.5 -translate-y-1/2 bg-slate-300" />
          {timelineItems.map((item) => {
            const th = THEMES.find((x) => x.id === item.themeId) ?? THEMES[0];
            const isHovered = hoveredDotId === item.id;
            const regionCode = isWorld
              ? item.country?.trim().toUpperCase()
              : item.state?.trim().toUpperCase();
            const countryFlag = isWorld
              ? WORLD_COUNTRY_TILES.find((c) => c.code === regionCode)?.flag
              : undefined;

            return (
              <div key={item.id} className="relative flex flex-col items-center shrink-0">
                {isHovered && (
                  <div className="pointer-events-none absolute -top-9 z-30 whitespace-nowrap rounded-lg border-2 border-slate-950 bg-slate-950 px-2 py-0.5 font-mono-num text-[10px] font-extrabold text-[#E8FF00]">
                    {th.emoji} {countryFlag ?? ''} {regionCode} · {item.date}
                  </div>
                )}
                <button
                  type="button"
                  onMouseEnter={() => setHoveredDotId(item.id)}
                  onMouseLeave={() => setHoveredDotId((prev) => (prev === item.id ? null : prev))}
                  onFocus={() => setHoveredDotId(item.id)}
                  onBlur={() => setHoveredDotId(null)}
                  onClick={() => regionCode && setSelectedCode(regionCode)}
                  aria-label={`${item.id} ${regionCode} ${item.date}`}
                  style={{ backgroundColor: THEME_HEX[item.themeId].dot }}
                  className="relative z-10 h-5 w-5 sm:h-6 sm:w-6 rounded-full border-2 border-slate-950 transition-transform duration-200 hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
