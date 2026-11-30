import { useMemo } from "react";
import { MOOD_OPTIONS, type MoodId } from "@/lib/moods";
import type { Participant } from "@/lib/room-types";

interface TeamThermometerBarProps {
  participants: Participant[];
}

interface StatItem {
  moodId: MoodId;
  label: string;
  emoji: string;
  count: number;
  percentage: number;
  barColor: string;
  badgeClass: string;
}

const MOOD_COLOR_MAP: Record<MoodId, string> = {
  motivated: "bg-blue-500",
  happy: "bg-emerald-500",
  neutral: "bg-slate-400",
  tired: "bg-amber-500",
  stressed: "bg-rose-500",
  sad: "bg-purple-500",
};

export function TeamThermometerBar({ participants }: TeamThermometerBarProps) {
  const stats = useMemo(() => {
    const voted = participants.filter((p) => p.hasVoted && p.mood);
    const total = voted.length;
    if (total === 0) return [];

    const counts: Partial<Record<MoodId, number>> = {};
    for (const p of voted) {
      if (p.mood) {
        counts[p.mood] = (counts[p.mood] || 0) + 1;
      }
    }

    const items: StatItem[] = [];
    for (const opt of MOOD_OPTIONS) {
      const count = counts[opt.id] || 0;
      if (count > 0) {
        items.push({
          moodId: opt.id,
          label: opt.label,
          emoji: opt.emoji,
          count,
          percentage: Math.round((count / total) * 100),
          barColor: MOOD_COLOR_MAP[opt.id] || "bg-blue-500",
          badgeClass: opt.badgeClass,
        });
      }
    }

    // Ordena do maior para o menor
    return items.sort((a, b) => b.count - a.count);
  }, [participants]);

  const totalVoted = participants.filter((p) => p.hasVoted && p.mood).length;
  if (totalVoted === 0) return null;

  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-sm mb-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center gap-2">
            🌡️ Termômetro da Equipe
          </span>
          <span className="text-xs text-slate-400 font-medium">
            ({totalVoted} {totalVoted === 1 ? "voto contabilizado" : "votos contabilizados"})
          </span>
        </div>
      </div>

      {/* Barra de Progresso Segmentada */}
      <div className="w-full h-4 sm:h-5 rounded-full overflow-hidden flex bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200/80 dark:border-slate-700">
        {stats.map((item) => (
          <div
            key={item.moodId}
            style={{ width: `${item.percentage}%` }}
            title={`${item.emoji} ${item.label}: ${item.percentage}% (${item.count})`}
            className={`h-full ${item.barColor} transition-all duration-500 first:rounded-l-full last:rounded-r-full relative group cursor-default`}
          />
        ))}
      </div>

      {/* Legenda com Chips Percentuais */}
      <div className="flex flex-wrap items-center gap-2 mt-3.5">
        {stats.map((item) => (
          <div
            key={item.moodId}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-semibold border ${item.badgeClass}`}
          >
            <span>{item.emoji}</span>
            <span>{item.percentage}%</span>
            <span className="font-normal opacity-90">{item.label}</span>
            <span className="text-[10px] opacity-70">({item.count})</span>
          </div>
        ))}
      </div>
    </div>
  );
}
