import { Check, Clock, MessageSquareQuote, Shield } from "lucide-react";
import { MOOD_BY_ID } from "@/lib/moods";
import type { Participant, RevealMode, RoomStatus } from "@/lib/room-types";
import { getInitials } from "@/lib/room-types";

interface ParticipantCardProps {
  participant: Participant;
  roomStatus: RoomStatus;
  revealMode: RevealMode;
  isCurrentUser: boolean;
  onOpenSpotlight?: (participant: Participant) => void;
}

export function ParticipantCard({
  participant,
  roomStatus,
  revealMode,
  isCurrentUser,
  onOpenSpotlight,
}: ParticipantCardProps) {
  const isRevealed = roomStatus === "revealed" || revealMode === "immediate";
  const hasVoted = participant.hasVoted;
  const moodOption = participant.mood ? MOOD_BY_ID[participant.mood] : null;

  // ESTADO 1: Aguardando Voto
  if (!hasVoted) {
    return (
      <div className="relative flex flex-col items-center justify-between p-5 sm:p-6 rounded-3xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-white/60 dark:bg-slate-900/40 backdrop-blur-sm min-h-[220px] transition-all hover:border-slate-400">
        {/* Top Badges */}
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-1">
            {isCurrentUser && (
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                Você
              </span>
            )}
            {participant.isHost && (
              <span
                title="Facilitador"
                className="text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 p-1 rounded-full border border-indigo-200 dark:border-indigo-800 inline-flex items-center"
              >
                <Shield className="w-3 h-3" />
              </span>
            )}
          </div>
          <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
            <Clock className="w-3 h-3" />
          </span>
        </div>

        {/* Center Avatar & Status */}
        <div className="flex flex-col items-center my-auto text-center">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg shadow-sm mb-3 ${
              participant.avatarBg || "bg-slate-400 text-white"
            }`}
          >
            {getInitials(participant.name)}
          </div>
          <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm max-w-[150px] truncate">
            {participant.name}
          </span>
        </div>

        {/* Bottom Badge: Escolhendo... */}
        <div className="w-full text-center mt-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
            Escolhendo...
          </span>
        </div>
      </div>
    );
  }

  // ESTADO 2: Voto Registrado no Modo Oculto (Carta virada para baixo)
  if (!isRevealed) {
    return (
      <div className="relative flex flex-col items-center justify-between p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md min-h-[220px] transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 overflow-hidden">
        {/* Card Back Texture Decoration */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:12px_12px]" />

        {/* Top Badges */}
        <div className="w-full flex items-center justify-between z-10">
          <div className="flex items-center gap-1">
            {isCurrentUser && (
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
                Você
              </span>
            )}
            {participant.isHost && (
              <span
                title="Facilitador"
                className="text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 p-1 rounded-full border border-indigo-200 dark:border-indigo-800 inline-flex items-center"
              >
                <Shield className="w-3 h-3" />
              </span>
            )}
          </div>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
            Poker Card
          </span>
        </div>

        {/* Center: Card Back Motif */}
        <div className="flex flex-col items-center my-auto text-center z-10 py-2">
          <div className="w-16 h-20 rounded-2xl bg-gradient-to-br from-indigo-500 via-blue-600 to-indigo-700 p-0.5 shadow-md flex items-center justify-center transform transition-transform group-hover:scale-105">
            <div className="w-full h-full rounded-[14px] border border-white/20 flex flex-col items-center justify-center p-2 bg-indigo-600/90 text-white">
              <div className="w-6 h-6 rounded-full border border-white/40 flex items-center justify-center text-xs font-black">
                ✓
              </div>
            </div>
          </div>
          <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm mt-2 max-w-[150px] truncate">
            {participant.name}
          </span>
        </div>

        {/* Bottom Badge: Pronto ✓ */}
        <div className="w-full text-center mt-2 z-10">
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shadow-sm">
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            Pronto ✓
          </span>
        </div>
      </div>
    );
  }

  // ESTADO 3: Revelado ou Modo Aberto (Carta Virada com Emoji e Motivo)
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpenSpotlight?.(participant)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenSpotlight?.(participant);
        }
      }}
      className="group relative flex flex-col items-center justify-between p-5 sm:p-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-md min-h-[220px] transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 overflow-hidden"
    >
      {/* Top Badges */}
      <div className="w-full flex items-center justify-between">
        <div className="flex items-center gap-1">
          {isCurrentUser && (
            <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full border border-blue-200 dark:border-blue-800">
              Você
            </span>
          )}
          {participant.isHost && (
            <span
              title="Facilitador"
              className="text-[10px] font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 p-1 rounded-full border border-indigo-200 dark:border-indigo-800 inline-flex items-center"
            >
              <Shield className="w-3 h-3" />
            </span>
          )}
        </div>
        <span className="text-[11px] font-medium text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          Ver detalhes ↗
        </span>
      </div>

      {/* Center: Emoji Gigante e Sentimento */}
      <div className="flex flex-col items-center my-auto text-center py-2">
        <div className="text-5xl sm:text-6xl transform group-hover:scale-110 transition-transform duration-300 filter drop-shadow-sm select-none">
          {moodOption?.emoji || "🙂"}
        </div>
        <span className="font-semibold text-slate-800 dark:text-slate-100 text-sm mt-3 max-w-[150px] truncate">
          {participant.name}
        </span>
        {moodOption && (
          <span
            className={`mt-1 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${moodOption.badgeClass}`}
          >
            {moodOption.label}
          </span>
        )}
      </div>

      {/* Bottom: Preview do Motivo/Desabafo se existir */}
      <div className="w-full mt-2">
        {participant.reason ? (
          <div className="bg-slate-50 dark:bg-slate-800/80 rounded-xl px-3 py-1.5 border border-slate-200/80 dark:border-slate-700/60 flex items-start gap-1.5 text-left">
            <MessageSquareQuote className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
            <p className="text-xs text-slate-600 dark:text-slate-300 italic line-clamp-2 leading-relaxed">
              "{participant.reason}"
            </p>
          </div>
        ) : (
          <div className="text-center">
            <span className="text-[11px] text-slate-400 italic">Sem comentário adicional</span>
          </div>
        )}
      </div>
    </div>
  );
}
