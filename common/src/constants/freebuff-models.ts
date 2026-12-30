import {
  addDaysToYmd,
  getUtcForZonedTime,
  getZonedParts,
  type ZonedDateParts,
} from '../util/zoned-time'

/**
 * Models a freebuff user can pick between in the waiting-room model selector.
 *
 * Each model has its own queue (server keys queue position by `model`), so the
 * list here is effectively the set of separate waiting lines. Order is the
 * order shown in the UI.
 */
export interface FreebuffModelOption {
  /** Stable ID used in the wire protocol and DB. Matches the model id passed
   *  to the chat-completions endpoint. */
  id: string
  /** Short label for the selector UI. */
  displayName: string
  /** One-line description shown next to the label. */
  tagline: string
  /** Availability policy for the selector and server-side admission. */
  availability: 'always' | 'deployment_hours'
  /** Optional caveat shown in the picker (e.g. data-collection warning).
   *  Rendered in the warning/secondary color so users spot it before
   *  picking the model. */
  warning?: string
}

/** Server-facing fallback copy for APIs and provider errors that can't know
 *  the caller's local timezone. The CLI should render
 *  `getFreebuffDeploymentAvailabilityLabel()` instead. */
export const FREEBUFF_DEPLOYMENT_HOURS_LABEL = '9am ET-5pm PT every day'
export const FREEBUFF_GEMINI_PRO_MODEL_ID = 'google/gemini-3.1-pro-preview'
export const FREEBUFF_DEEPSEEK_V4_PRO_MODEL_ID = 'deepseek/deepseek-v4-pro'
export const FREEBUFF_DEEPSEEK_V4_FLASH_MODEL_ID = 'deepseek/deepseek-v4-flash'
export const FREEBUFF_GLM_MODEL_ID = 'z-ai/glm-5.1'
export const FREEBUFF_KIMI_MODEL_ID = 'moonshotai/kimi-k2.6'
export const FREEBUFF_MINIMAX_MODEL_ID = 'minimax/minimax-m2.7'
export const FREEBUFF_GEMINI_4_ARGON_MODEL_ID = 'google/gemini-4-argon'
export const FREEBUFF_KIMI_K3_ECO_MODEL_ID = 'crof/kimi-k3-eco'
export const FREEBUFF_GPT_61_SOL_MODEL_ID = 'openai/gpt-6.1-sol'
export const FREEBUFF_GPT_61_TERRA_MODEL_ID = 'openai/gpt-6.1-terra'
export const FREEBUFF_GPT_6_LUNA_MODEL_ID = 'openai/gpt-6-luna'
export const FREEBUFF_MIMO_V25_MODEL_ID = 'mimo/mimo-v2.5'
export const FREEBUFF_MIMO_V26_PRO_MODEL_ID = 'mimo/mimo-v2.6-pro'
export const FREEBUFF_SOLAR_PRO_4_MODEL_ID = 'upstage/solar-pro4'
export const FREEBUFF_SOLAR_MINI_4_MODEL_ID = 'upstage/solar-mini4'
export const FREEBUFF_GEMINI_38_FLASH_MODEL_ID = 'google/gemini-3.8-flash'
export const FREEBUFF_MUSE_SPARK_13_CONTRIBUTOR_MODEL_ID =
  'meta/muse-spark-1.3-contributor'
export const FREEBUFF_PREMIUM_SESSION_LIMIT = 5
export const FREEBUFF_LIMITED_SESSION_LIMIT = 5
export const FREEBUFF_PREMIUM_SESSION_RESET_TIMEZONE = 'America/Los_Angeles'
export const FREEBUFF_PREMIUM_SESSION_PERIOD = 'pacific_day'
export const FREEBUFF_LIMITED_SESSION_RESET_TIMEZONE =
  FREEBUFF_PREMIUM_SESSION_RESET_TIMEZONE
export const FREEBUFF_LIMITED_SESSION_PERIOD = FREEBUFF_PREMIUM_SESSION_PERIOD
/** Deprecated wire compatibility field. Premium usage now resets at midnight
 *  Pacific time rather than using a rolling hourly window. */
export const FREEBUFF_PREMIUM_SESSION_WINDOW_HOURS = 24
export const FREEBUFF_LIMITED_SESSION_WINDOW_HOURS =
  FREEBUFF_PREMIUM_SESSION_WINDOW_HOURS
const FREEBUFF_EASTERN_TIMEZONE = 'America/New_York'
const FREEBUFF_PACIFIC_TIMEZONE = 'America/Los_Angeles'

interface LocalTimeFormatOptions {
  locale?: string
  timeZone?: string
}

/** Smart freebuff models that benefit from spawning the gemini-thinker
 *  subagent for deeper reasoning. Fast models (e.g. MiniMax) skip it because
 *  the extra round-trip would defeat the "fastest" tier. Used by the CLI to
 *  toggle the gemini-thinker spawnable + prompts based on the user's pick,
 *  and by the server to admit gemini-thinker child requests against a parent
 *  session bound to one of these models. */
export const FREEBUFF_GEMINI_THINKER_PARENT_MODELS = new Set<string>([
  FREEBUFF_KIMI_MODEL_ID,
  FREEBUFF_DEEPSEEK_V4_PRO_MODEL_ID,
])

export function canFreebuffModelSpawnGeminiThinker(modelId: string): boolean {
  return FREEBUFF_GEMINI_THINKER_PARENT_MODELS.has(modelId)
}

export const FREEBUFF_MODELS = [
  {
    id: FREEBUFF_GEMINI_4_ARGON_MODEL_ID,
    displayName: 'Gemini 4 Argon',
    tagline: 'Google flagship',
    availability: 'always',
  },
  {
    id: FREEBUFF_KIMI_K3_ECO_MODEL_ID,
    displayName: 'Kimi K3',
    tagline: 'Via CrofAI',
    availability: 'always',
  },
  {
    id: FREEBUFF_GPT_61_SOL_MODEL_ID,
    displayName: 'GPT-6.1 Sol',
    tagline: 'OpenAI flagship · 1/day',
    availability: 'always',
  },
  {
    id: FREEBUFF_GPT_61_TERRA_MODEL_ID,
    displayName: 'GPT-6.1 Terra',
    tagline: 'OpenAI · 2/day',
    availability: 'always',
  },
  {
    id: FREEBUFF_GPT_6_LUNA_MODEL_ID,
    displayName: 'GPT-6 Luna',
    tagline: 'Strong all-around',
    availability: 'always',
  },
  {
    id: FREEBUFF_MIMO_V26_PRO_MODEL_ID,
    displayName: 'MiMo 2.6 Pro',
    tagline: 'Strong reasoning',
    availability: 'always',
  },
  {
    id: FREEBUFF_GEMINI_38_FLASH_MODEL_ID,
    displayName: 'Gemini 3.8 Flash',
    tagline: 'Fast & capable',
    availability: 'always',
  },
  {
    id: FREEBUFF_MUSE_SPARK_13_CONTRIBUTOR_MODEL_ID,
    displayName: 'Muse Spark 1.3',
    tagline: 'Falls back when busy',
    availability: 'always',
  },
  {
    id: FREEBUFF_DEEPSEEK_V4_FLASH_MODEL_ID,
    displayName: 'DeepSeek V4.1 Flash',
    tagline: 'Smart & Fast',
    availability: 'always',
    warning: 'Collects data for training',
  },
  {
    id: FREEBUFF_SOLAR_PRO_4_MODEL_ID,
    displayName: 'Solar Pro 4',
    tagline: '0 Freebucks promo',
    availability: 'always',
    warning: 'Collects data for training',
  },
  {
    id: FREEBUFF_SOLAR_MINI_4_MODEL_ID,
    displayName: 'Solar Mini 4',
    tagline: 'Fast · 0 Freebucks',
    availability: 'always',
    warning: 'Collects data for training',
  },
  {
    id: FREEBUFF_MIMO_V25_MODEL_ID,
    displayName: 'MiMo v2.6 Flash Fast',
    tagline: 'Balanced',
    availability: 'always',
  },
] as const satisfies readonly FreebuffModelOption[]

export const LEGACY_FREEBUFF_MODELS = [
  {
    id: FREEBUFF_DEEPSEEK_V4_PRO_MODEL_ID,
    displayName: 'DeepSeek V4 Pro',
    tagline: 'Legacy',
    availability: 'always',
    warning: 'Collects data for training',
  },
  {
    id: FREEBUFF_KIMI_MODEL_ID,
    displayName: 'Kimi K2.6',
    tagline: 'Legacy',
    availability: 'always',
  },
  {
    id: FREEBUFF_MINIMAX_MODEL_ID,
    displayName: 'MiniMax M2.7',
    tagline: 'Legacy',
    availability: 'always',
  },
  {
    id: FREEBUFF_GLM_MODEL_ID,
    displayName: 'GLM 5.1',
    tagline: 'Legacy',
    availability: 'deployment_hours',
  },
] as const satisfies readonly FreebuffModelOption[]

export const FREEBUFF_PREMIUM_MODEL_IDS = [
  FREEBUFF_GEMINI_4_ARGON_MODEL_ID,
  FREEBUFF_KIMI_K3_ECO_MODEL_ID,
  FREEBUFF_GPT_61_SOL_MODEL_ID,
  FREEBUFF_GPT_61_TERRA_MODEL_ID,
  FREEBUFF_GPT_6_LUNA_MODEL_ID,
  FREEBUFF_MIMO_V26_PRO_MODEL_ID,
  FREEBUFF_GEMINI_38_FLASH_MODEL_ID,
  FREEBUFF_MUSE_SPARK_13_CONTRIBUTOR_MODEL_ID,
  FREEBUFF_DEEPSEEK_V4_PRO_MODEL_ID,
  FREEBUFF_KIMI_MODEL_ID,
  FREEBUFF_GLM_MODEL_ID,
] as const

export const SUPPORTED_FREEBUFF_MODELS = [
  ...FREEBUFF_MODELS,
  ...LEGACY_FREEBUFF_MODELS,
] as const satisfies readonly FreebuffModelOption[]

export type FreebuffModelId = (typeof FREEBUFF_MODELS)[number]['id']
export type SupportedFreebuffModelId =
  (typeof SUPPORTED_FREEBUFF_MODELS)[number]['id']
export type FreebuffPremiumModelId = (typeof FREEBUFF_PREMIUM_MODEL_IDS)[number]

/** What new freebuff users see selected in the picker. MiniMax is the
 *  fastest always-available option and backs the default base2-free agent.
 *  Callers that need a guaranteed-available id for resolution / auto-fallbacks
 *  should use FALLBACK_FREEBUFF_MODEL_ID instead. */
export const DEFAULT_FREEBUFF_MODEL_ID: FreebuffModelId =
  FREEBUFF_DEEPSEEK_V4_FLASH_MODEL_ID

/** Always-available fallback used when the requested model can't be served
 *  right now (unknown id, deployment hours closed, etc.). Kept distinct from
 *  DEFAULT_FREEBUFF_MODEL_ID so a new user's "preferred default" can be the
 *  smartest model without auto-flipping anyone to a closed serverless model. */
export const FALLBACK_FREEBUFF_MODEL_ID: FreebuffModelId =
  FREEBUFF_DEEPSEEK_V4_FLASH_MODEL_ID

export const LIMITED_FREEBUFF_MODEL_ID: FreebuffModelId =
  FREEBUFF_DEEPSEEK_V4_FLASH_MODEL_ID
export const LIMITED_FREEBUFF_MODELS = FREEBUFF_MODELS.filter(
  (model) => model.id === LIMITED_FREEBUFF_MODEL_ID,
)

export type FreebuffAccessTier = 'full' | 'limited'

export function getFreebuffModelsForAccessTier(
  accessTier: FreebuffAccessTier | null | undefined,
): readonly FreebuffModelOption[] {
  if (accessTier === 'limited') return LIMITED_FREEBUFF_MODELS
  return FREEBUFF_MODELS
}

export function isFreebuffModelAllowedForAccessTier(
  model: string | null | undefined,
  accessTier: FreebuffAccessTier | null | undefined,
): boolean {
  if (!model) return false
  if (accessTier !== 'limited') return isSupportedFreebuffModelId(model)
  return model === LIMITED_FREEBUFF_MODEL_ID
}

export function isFreebuffModelId(
  id: string | null | undefined,
): id is FreebuffModelId {
  if (!id) return false
  return FREEBUFF_MODELS.some((m) => m.id === id)
}

export function resolveFreebuffModel(
  id: string | null | undefined,
): FreebuffModelId {
  return isFreebuffModelId(id) ? id : FALLBACK_FREEBUFF_MODEL_ID
}

export function resolveFreebuffModelForAccessTier(
  id: string | null | undefined,
  accessTier: FreebuffAccessTier | null | undefined,
): SupportedFreebuffModelId {
  if (accessTier === 'limited') return LIMITED_FREEBUFF_MODEL_ID
  const resolved = resolveSupportedFreebuffModel(id)
  return isFreebuffModelAllowedForAccessTier(resolved, accessTier)
    ? resolved
    : FALLBACK_FREEBUFF_MODEL_ID
}

export function isSupportedFreebuffModelId(
  id: string | null | undefined,
): id is SupportedFreebuffModelId {
  if (!id) return false
  return SUPPORTED_FREEBUFF_MODELS.some((m) => m.id === id)
}

export function isFreebuffPremiumModelId(
  id: string | null | undefined,
): id is FreebuffPremiumModelId {
  if (!id) return false
  return FREEBUFF_PREMIUM_MODEL_IDS.some((modelId) => modelId === id)
}

export function resolveSupportedFreebuffModel(
  id: string | null | undefined,
): SupportedFreebuffModelId {
  return isSupportedFreebuffModelId(id) ? id : FALLBACK_FREEBUFF_MODEL_ID
}

export function getFreebuffModel(id: string): FreebuffModelOption {
  return (
    SUPPORTED_FREEBUFF_MODELS.find((m) => m.id === id) ??
    FREEBUFF_MODELS.find((m) => m.id === FALLBACK_FREEBUFF_MODEL_ID)!
  )
}

function getNextFreebuffDeploymentStart(now: Date): Date {
  const easternNow = getZonedParts(now, FREEBUFF_EASTERN_TIMEZONE)
  const isBeforeTodayOpen = easternNow.hour < 9

  const offset = isBeforeTodayOpen ? 0 : 1

  return getUtcForZonedTime(
    addDaysToYmd(easternNow.year, easternNow.month, easternNow.day, offset),
    FREEBUFF_EASTERN_TIMEZONE,
    9,
    0,
  )
}

function getCurrentFreebuffDeploymentEnd(now: Date): Date {
  const pacificNow = getZonedParts(now, FREEBUFF_PACIFIC_TIMEZONE)
  return getUtcForZonedTime(pacificNow, FREEBUFF_PACIFIC_TIMEZONE, 17, 0)
}

function isSameLocalDay(left: Date, right: Date, timeZone?: string): boolean {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  return formatter.format(left) === formatter.format(right)
}

function formatLocalTime(
  date: Date,
  referenceNow: Date,
  options: LocalTimeFormatOptions = {},
): string {
  const shouldShowWeekday = !isSameLocalDay(
    date,
    referenceNow,
    options.timeZone,
  )
  return new Intl.DateTimeFormat(options.locale, {
    timeZone: options.timeZone,
    weekday: shouldShowWeekday ? 'short' : undefined,
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function getFreebuffDeploymentAvailabilityLabel(
  now: Date = new Date(),
  options: LocalTimeFormatOptions = {},
): string {
  if (isFreebuffDeploymentHours(now)) {
    const closesAt = getCurrentFreebuffDeploymentEnd(now)
    return `until ${formatLocalTime(closesAt, now, options)}`
  }

  const opensAt = getNextFreebuffDeploymentStart(now)
  return `opens ${formatLocalTime(opensAt, now, options)}`
}

export function isFreebuffDeploymentHours(now: Date = new Date()): boolean {
  const eastern = getZonedParts(now, FREEBUFF_EASTERN_TIMEZONE)
  const pacific = getZonedParts(now, FREEBUFF_PACIFIC_TIMEZONE)
  return (
    eastern.hour * 60 + eastern.minute >= 9 * 60 &&
    pacific.hour * 60 + pacific.minute < 17 * 60
  )
}

export function isFreebuffModelAvailable(
  id: string,
  now: Date = new Date(),
): boolean {
  const model = SUPPORTED_FREEBUFF_MODELS.find((m) => m.id === id)
  if (!model) return false
  return model.availability === 'always' || isFreebuffDeploymentHours(now)
}

export function resolveAvailableFreebuffModel(
  id: string | null | undefined,
  now: Date = new Date(),
): FreebuffModelId {
  const resolved = resolveFreebuffModel(id)
  return isFreebuffModelAvailable(resolved, now)
    ? resolved
    : FALLBACK_FREEBUFF_MODEL_ID
}
