import { useEffect, useMemo, useState } from "react";
import { EyeOff, Filter, MessageSquareText, Search, Sparkles } from "lucide-react";

import {
  ANONYMOUS_LABEL,
  MOOD_BY_ID,
  MOOD_OPTIONS,
  computeMoodStats,
  formatRelativeTime,
  type MoodEntry,
  type MoodId,
} from "@/lib/moods";
import { cn } from "@/lib/utils";

interface MoodDashboardProps {
  entries: readonly MoodEntry[];
  now: number;
  title?: string;
  subtitle?: string;
  emptyCommentsMessage?: string;
}

export function MoodDashboard({
  entries,
  now,
  title = "Clima da equipe",
  subtitle,
  emptyCommentsMessage = "Nenhum comentário compartilhado ainda.",
}: MoodDashboardProps) {
  const [barsReady, setBarsReady] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<MoodId | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setBarsReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  const stats = computeMoodStats(entries);
  const total = entries.length;

  const commentedEntries = useMemo(() => {
    return entries.filter((entry) => Boolean(entry.comment?.trim()));
  }, [entries]);

  const filteredComments = useMemo(() => {
    return commentedEntries.filter((entry) => {
      const matchesMood = selectedFilter === "all" || entry.mood === selectedFilter;
      const matchesSearch =
        searchQuery.trim() === "" ||
        (entry.comment && entry.comment.toLowerCase().includes(searchQuery.toLowerCase())) ||
        entry.author.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesMood && matchesSearch;
    });
  }, [commentedEntries, selectedFilter, searchQuery]);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 1. SEÇÃO: Gráficos do Clima da Equipe */}
      <section
        aria-labelledby="team-climate-heading"
        className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm"
      >
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2
              id="team-climate-heading"
              className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 flex items-center gap-2"
            >
              <span>📊</span>
              <span>{title}</span>
            </h2>
            {subtitle && (
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                {subtitle}
              </p>
            )}
          </div>
          <span className="text-xs sm:text-sm font-semibold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
            {total} {total === 1 ? "registro total" : "registros totais"}
          </span>
        </div>

        {/* Barras de progresso com porcentagens e contagens */}
        {total === 0 ? (
          <div className="rounded-2xl p-8 text-center border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
            <span className="text-3xl mb-2 block">🌡️</span>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              Nenhum registro de sentimento cadastrado ainda
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Assim que os membros da equipe registrarem seus sentimentos, os gráficos e métricas
              aparecerão aqui.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {stats.map(({ option, count, percentage }) => (
              <div key={option.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2.5 font-semibold text-slate-800 dark:text-slate-200">
                    <span aria-hidden="true" className="text-xl leading-none">
                      {option.emoji}
                    </span>
                    <span>{option.label}</span>
                  </div>
                  <span className="tabular-nums text-sm font-bold text-slate-900 dark:text-slate-100">
                    {percentage}%
                    <span className="ml-1.5 font-normal text-slate-400">({count})</span>
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label={`${option.label}: ${percentage}%`}
                  aria-valuenow={percentage}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60"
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
        )}
      </section>

      {/* 2. SEÇÃO: Mural de Comentários */}
      <section
        aria-labelledby="comments-wall-heading"
        className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <MessageSquareText className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="comments-wall-heading"
                className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
              >
                Mural de comentários
              </h2>
              <p className="text-xs text-slate-500">
                Compartilhamentos, desabafos e reflexões da equipe
              </p>
            </div>
          </div>

          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700">
            {commentedEntries.length} {commentedEntries.length === 1 ? "comentário" : "comentários"}
          </span>
        </div>

        {/* Filtros e Busca no Mural */}
        {commentedEntries.length > 0 && (
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-1">
            {/* Filtro por Sentimento */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedFilter("all")}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-colors cursor-pointer",
                  selectedFilter === "all"
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300",
                )}
              >
                Todos ({commentedEntries.length})
              </button>

              {MOOD_OPTIONS.map((opt) => {
                const countForOpt = commentedEntries.filter((e) => e.mood === opt.id).length;
                if (countForOpt === 0) return null;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSelectedFilter(opt.id)}
                    className={cn(
                      "px-2.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition-colors cursor-pointer flex items-center gap-1",
                      selectedFilter === opt.id
                        ? "ring-2 ring-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300",
                    )}
                  >
                    <span>{opt.emoji}</span>
                    <span>{opt.label}</span>
                    <span className="opacity-70">({countForOpt})</span>
                  </button>
                );
              })}
            </div>

            {/* Input de Busca Rápida */}
            <div className="relative w-full md:w-56 shrink-0">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar no mural..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        )}

        {/* Lista de Cards do Mural */}
        {filteredComments.length === 0 ? (
          <div className="rounded-2xl p-8 text-center text-sm text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40">
            {commentedEntries.length === 0
              ? emptyCommentsMessage
              : "Nenhum comentário corresponde ao filtro aplicado."}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredComments.map((entry) => {
              const mood = MOOD_BY_ID[entry.mood];
              const displayAuthor = entry.anonymous ? ANONYMOUS_LABEL : entry.author;
              return (
                <article
                  key={entry.id}
                  className="rounded-2xl p-5 border border-slate-200/90 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850 hover:bg-white dark:hover:bg-slate-800 shadow-xs hover:shadow-md transition-all duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          aria-hidden="true"
                          className={cn(
                            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-xl leading-none shadow-xs",
                            mood.badgeClass,
                          )}
                        >
                          {mood.emoji}
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900 dark:text-slate-100">
                            {entry.anonymous && (
                              <EyeOff
                                className="h-3.5 w-3.5 text-slate-400"
                                aria-hidden="true"
                                title="Anônimo"
                              />
                            )}
                            <span>{displayAuthor}</span>
                          </div>
                          <span
                            className={cn(
                              "inline-block rounded-full border px-2 py-0.2 text-[10px] font-semibold mt-0.5",
                              mood.badgeClass,
                            )}
                          >
                            {mood.label}
                          </span>
                        </div>
                      </div>

                      <time className="text-[11px] font-medium text-slate-400 shrink-0">
                        {formatRelativeTime(entry.createdAt, now)}
                      </time>
                    </div>

                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 break-words italic pl-2 border-l-2 border-slate-300 dark:border-slate-700">
                      "{entry.comment}"
                    </p>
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
