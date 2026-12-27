export type Season = 'winter' | 'spring' | 'summer' | 'autumn'

export type SeasonMeta = {
  id: Season
  en: string
  my: string
  badge: string
  orbLight: [string, string]
  orbDark: [string, string]
  particleLight: string
  particleDark: string
}

export const SEASONS: Record<Season, SeasonMeta> = {
  winter: {
    id: 'winter',
    en: 'Winter',
    my: 'ဆောင်းရာသီ',
    badge: '❄',
    orbLight: ['rgba(2, 132, 199, 0.16)', 'rgba(99, 102, 241, 0.10)'],
    orbDark: ['rgba(56, 189, 248, 0.22)', 'rgba(129, 140, 248, 0.14)'],
    particleLight: 'rgba(2, 132, 199, 0.34)',
    particleDark: 'rgba(186, 230, 253, 0.45)',
  },
  spring: {
    id: 'spring',
    en: 'Spring',
    my: 'နွေဦးရာသီ',
    badge: '✿',
    orbLight: ['rgba(5, 150, 105, 0.15)', 'rgba(236, 72, 153, 0.10)'],
    orbDark: ['rgba(52, 211, 153, 0.20)', 'rgba(244, 114, 182, 0.14)'],
    particleLight: 'rgba(219, 39, 119, 0.28)',
    particleDark: 'rgba(249, 168, 212, 0.40)',
  },
  summer: {
    id: 'summer',
    en: 'Summer',
    my: 'နွေရာသီ',
    badge: '☀',
    orbLight: ['rgba(14, 165, 233, 0.16)', 'rgba(245, 158, 11, 0.12)'],
    orbDark: ['rgba(56, 189, 248, 0.22)', 'rgba(251, 191, 36, 0.14)'],
    particleLight: 'rgba(217, 119, 6, 0.30)',
    particleDark: 'rgba(253, 224, 71, 0.38)',
  },
  autumn: {
    id: 'autumn',
    en: 'Autumn',
    my: 'ဆောင်းဦးရာသီ',
    badge: '🍂',
    orbLight: ['rgba(217, 119, 6, 0.16)', 'rgba(13, 148, 136, 0.11)'],
    orbDark: ['rgba(251, 146, 60, 0.20)', 'rgba(45, 212, 191, 0.13)'],
    particleLight: 'rgba(194, 65, 12, 0.30)',
    particleDark: 'rgba(253, 186, 116, 0.40)',
  },
}

export function detectSeason(date = new Date()): Season {
  const m = date.getMonth() // 0 = Jan, 11 = Dec
  if (m === 11 || m <= 1) return 'winter'
  if (m >= 2 && m <= 4) return 'spring'
  if (m >= 5 && m <= 7) return 'summer'
  return 'autumn'
}

export function applySeasonToDom(season: Season = detectSeason()) {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset['season'] = season
  }
  return season
}
