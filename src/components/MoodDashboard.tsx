import { useEffect, useState } from "react";
import { EyeOff, MessageSquareText } from "lucide-react";

import {
  ANONYMOUS_LABEL,
  MOOD_BY_ID,
  computeMoodStats,
  formatRelativeTime,
  type MoodEntry,
} from "@/lib/moods";
import { cn } from "@/lib/utils";

interface MoodDashboardProps {
  entries: readonly MoodEntry[];
  now: number;
}

export function MoodDashboard({ entries, now }: MoodDashboardProps) {
  const [barsReady, setBarsReady] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setBarsReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const stats = computeMoodStats(entries);
  const commentedEntries = entries.filter((entry) => Boolean(entry.comment?.trim()));
  const total = entries.length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <section
        aria-labelledby="weekly-summary-heading"
        className="surface-card rounded-3xl p-6 sm:p-8"
      >
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="weekly-summary-heading"
            className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
          >
            Clima da semana
          </h2>
          <span className="text-sm font-medium text-muted-foreground">
            {total} {total === 1 ? "registro" : "registros"}
          </span>
        </div>

        <div className="space-y-4">
          {stats.map(({ option, count, percentage }) => (
            <div key={option.id} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2.5 font-medium text-foreground">
                  <span aria-hidden="true" className="text-lg leading-none">
                    {option.emoji}
                  </span>
                  <span>{option.label}</span>
                </div>
                <span className="tabular-nums text-sm font-semibold text-foreground">
                  {percentage}%
                  <span className="ml-1.5 font-normal text-muted-foreground">({count})</span>
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${option.label}: ${percentage}%`}
                aria-valuenow={percentage}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-3 w-full overflow-hidden rounded-full bg-secondary"
              >
                <div
                  className={cn(
                    "h-full rounded-full transition-[width] duration-700 ease-out",
                    option.barClass,
                  )}
                  style={{ width: barsReady ? `${percentage}%` : "0%" }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="comments-wall-heading" className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2
            id="comments-wall-heading"
            className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground sm:text-xl"
          >
            <MessageSquareText className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            Mural de comentários
          </h2>
          <span className="text-sm text-muted-foreground">
            {commentedEntries.length} {commentedEntries.length === 1 ? "comentário" : "comentários"}
          </span>
        </div>

        {commentedEntries.length === 0 ? (
          <div className="surface-card rounded-3xl p-8 text-center text-sm text-muted-foreground">
            Nenhum comentário compartilhado ainda nesta semana.
          </div>
        ) : (
          <div className="space-y-3">
            {commentedEntries.map((entry) => {
              const mood = MOOD_BY_ID[entry.mood];
              const displayAuthor = entry.anonymous ? ANONYMOUS_LABEL : entry.author;
              return (
                <article
                  key={entry.id}
                  className="surface-card rounded-3xl p-5 transition-colors sm:p-6"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      aria-hidden="true"
                      className={cn(
                        "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border text-2xl leading-none",
                        mood.badgeClass,
                      )}
                    >
                      {mood.emoji}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                            {entry.anonymous && (
                              <EyeOff
                                className="h-3.5 w-3.5 text-muted-foreground"
                                aria-hidden="true"
                              />
                            )}
                            {displayAuthor}
                          </span>
                          <span
                            className={cn(
                              "rounded-full border px-2.5 py-0.5 text-xs font-medium",
                              mood.badgeClass,
                            )}
                          >
                            {mood.label}
                          </span>
                        </div>

                        <time className="text-xs text-muted-foreground">
                          {formatRelativeTime(entry.createdAt, now)}
                        </time>
                      </div>

                      <p className="mt-2.5 break-words text-sm leading-relaxed text-foreground/90 sm:text-[0.95rem]">
                        {entry.comment}
                      </p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
