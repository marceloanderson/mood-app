export type MoodId = "motivated" | "happy" | "neutral" | "tired" | "stressed" | "sad";

export interface MoodOption {
  id: MoodId;
  emoji: string;
  label: string;
  activeClass: string;
  barClass: string;
  badgeClass: string;
}

export interface MoodEntry {
  id: string;
  mood: MoodId;
  author: string;
  anonymous: boolean;
  comment?: string;
  createdAt: number;
}

export interface MoodStat {
  option: MoodOption;
  count: number;
  percentage: number;
}

export const MOOD_OPTIONS: readonly MoodOption[] = [
  {
    id: "motivated",
    emoji: "🚀",
    label: "Motivado",
    activeClass:
      "border-mood-motivated-border bg-mood-motivated-bg text-mood-motivated-text ring-2 ring-mood-motivated/20",
    barClass: "bg-mood-motivated",
    badgeClass: "bg-mood-motivated-bg text-mood-motivated-text border-mood-motivated-border/50",
  },
  {
    id: "happy",
    emoji: "😁",
    label: "Feliz",
    activeClass:
      "border-mood-happy-border bg-mood-happy-bg text-mood-happy-text ring-2 ring-mood-happy/20",
    barClass: "bg-mood-happy",
    badgeClass: "bg-mood-happy-bg text-mood-happy-text border-mood-happy-border/50",
  },
  {
    id: "neutral",
    emoji: "😐",
    label: "Normal",
    activeClass:
      "border-mood-neutral-border bg-mood-neutral-bg text-mood-neutral-text ring-2 ring-mood-neutral/20",
    barClass: "bg-mood-neutral",
    badgeClass: "bg-mood-neutral-bg text-mood-neutral-text border-mood-neutral-border/50",
  },
  {
    id: "tired",
    emoji: "😮‍💨",
    label: "Cansado",
    activeClass:
      "border-mood-tired-border bg-mood-tired-bg text-mood-tired-text ring-2 ring-mood-tired/20",
    barClass: "bg-mood-tired",
    badgeClass: "bg-mood-tired-bg text-mood-tired-text border-mood-tired-border/50",
  },
  {
    id: "stressed",
    emoji: "🤯",
    label: "Estressado",
    activeClass:
      "border-mood-stressed-border bg-mood-stressed-bg text-mood-stressed-text ring-2 ring-mood-stressed/20",
    barClass: "bg-mood-stressed",
    badgeClass: "bg-mood-stressed-bg text-mood-stressed-text border-mood-stressed-border/50",
  },
  {
    id: "sad",
    emoji: "😢",
    label: "Triste",
    activeClass: "border-mood-sad-border bg-mood-sad-bg text-mood-sad-text ring-2 ring-mood-sad/20",
    barClass: "bg-mood-sad",
    badgeClass: "bg-mood-sad-bg text-mood-sad-text border-mood-sad-border/50",
  },
] as const;

export const MOOD_BY_ID: Record<MoodId, MoodOption> = {
  motivated: MOOD_OPTIONS[0]!,
  happy: MOOD_OPTIONS[1]!,
  neutral: MOOD_OPTIONS[2]!,
  tired: MOOD_OPTIONS[3]!,
  stressed: MOOD_OPTIONS[4]!,
  sad: MOOD_OPTIONS[5]!,
};

export const ANONYMOUS_LABEL = "Membro Anônimo";
export const DEFAULT_USER_LABEL = "Você";
export const STORAGE_KEY = "termometro-sentimentos:entries:v1";

// Fixed timestamp for SSR so initial server and client markup match before hydration.
export const SSR_REFERENCE_TIME = 1_764_000_000_000;

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

interface SeedItem {
  id: string;
  mood: MoodId;
  author: string;
  anonymous: boolean;
  comment?: string;
  offsetMs: number;
}

const INITIAL_SEEDS: readonly SeedItem[] = [
  {
    id: "seed-1",
    mood: "motivated",
    author: "Ana S.",
    anonymous: false,
    comment: "Entregamos o MVP na data!",
    offsetMs: 2 * HOUR_MS,
  },
  {
    id: "seed-2",
    mood: "tired",
    author: "Carlos M.",
    anonymous: false,
    comment: "Muitas reuniões de alinhamento.",
    offsetMs: 5 * HOUR_MS,
  },
  {
    id: "seed-3",
    mood: "stressed",
    author: ANONYMOUS_LABEL,
    anonymous: true,
    comment: "Tivemos instabilidade no deploy.",
    offsetMs: 8 * HOUR_MS,
  },
  {
    id: "seed-4",
    mood: "happy",
    author: "Bruno K.",
    anonymous: false,
    offsetMs: DAY_MS + 2 * HOUR_MS,
  },
  {
    id: "seed-5",
    mood: "motivated",
    author: "Diana L.",
    anonymous: false,
    offsetMs: DAY_MS + 4 * HOUR_MS,
  },
];

export function createInitialMoodEntries(referenceNow: number): MoodEntry[] {
  return INITIAL_SEEDS.map(({ offsetMs, comment, ...rest }) => ({
    ...rest,
    ...(comment ? { comment } : {}),
    createdAt: referenceNow - offsetMs,
  }));
}

export function createMoodEntry(input: {
  mood: MoodId;
  comment: string;
  anonymous: boolean;
  now?: number;
}): MoodEntry {
  const trimmed = input.comment.trim();
  const createdAt = input.now ?? Date.now();
  return {
    id: `entry-${createdAt}-${Math.random().toString(36).slice(2, 8)}`,
    mood: input.mood,
    author: input.anonymous ? ANONYMOUS_LABEL : DEFAULT_USER_LABEL,
    anonymous: input.anonymous,
    ...(trimmed ? { comment: trimmed } : {}),
    createdAt,
  };
}

export function computeMoodStats(entries: readonly MoodEntry[]): MoodStat[] {
  const total = entries.length;
  const counts: Record<MoodId, number> = {
    motivated: 0,
    happy: 0,
    neutral: 0,
    tired: 0,
    stressed: 0,
    sad: 0,
  };

  for (const entry of entries) {
    counts[entry.mood] += 1;
  }

  return MOOD_OPTIONS.map((option) => {
    const count = counts[option.id];
    const percentage = total === 0 ? 0 : Math.round((count / total) * 100);
    return { option, count, percentage };
  });
}

export function formatRelativeTime(timestamp: number, now: number): string {
  const diffMs = Math.max(0, now - timestamp);
  const minutes = Math.floor(diffMs / MINUTE_MS);

  if (minutes < 1) return "agora mesmo";
  if (minutes < 60) return `há ${minutes} ${minutes === 1 ? "minuto" : "minutos"}`;

  const hours = Math.floor(diffMs / HOUR_MS);
  if (hours < 24) return `há ${hours} ${hours === 1 ? "hora" : "horas"}`;

  const days = Math.floor(diffMs / DAY_MS);
  if (days < 7) return `há ${days} ${days === 1 ? "dia" : "dias"}`;

  const weeks = Math.floor(days / 7);
  return `há ${weeks} ${weeks === 1 ? "semana" : "semanas"}`;
}

export function loadStoredMoodEntries(): MoodEntry[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(
      (item): item is MoodEntry =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as MoodEntry).id === "string" &&
        typeof (item as MoodEntry).mood === "string" &&
        (item as MoodEntry).mood in MOOD_BY_ID &&
        typeof (item as MoodEntry).author === "string" &&
        typeof (item as MoodEntry).anonymous === "boolean" &&
        typeof (item as MoodEntry).createdAt === "number",
    );
  } catch {
    return null;
  }
}

export function saveMoodEntries(entries: readonly MoodEntry[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage quota / private mode errors.
  }
}

export function participantsToMoodEntries(
  participants: Array<{
    id: string;
    name: string;
    hasVoted: boolean;
    mood?: MoodId;
    reason?: string;
    votedAt?: number;
  }>,
  now: number = Date.now(),
): MoodEntry[] {
  return participants
    .filter((p) => p.hasVoted && p.mood)
    .map((p) => ({
      id: p.id,
      mood: p.mood!,
      author: p.name,
      anonymous: false,
      comment: p.reason,
      createdAt: p.votedAt || now,
    }));
}
