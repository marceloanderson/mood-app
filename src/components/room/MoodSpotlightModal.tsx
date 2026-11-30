import { ChevronLeft, ChevronRight, MessageSquareQuote, Shield, X } from "lucide-react";
import { MOOD_BY_ID } from "@/lib/moods";
import type { Participant } from "@/lib/room-types";
import { getInitials } from "@/lib/room-types";
import { Button } from "@/components/ui/button";

interface MoodSpotlightModalProps {
  participant: Participant | null;
  allParticipants: Participant[];
  onClose: () => void;
  onSelectParticipant: (participant: Participant) => void;
}

export function MoodSpotlightModal({
  participant,
  allParticipants,
  onClose,
  onSelectParticipant,
}: MoodSpotlightModalProps) {
  if (!participant) return null;

  const moodOption = participant.mood ? MOOD_BY_ID[participant.mood] : null;

  // Filtra participantes que já votaram para navegação
  const votedParticipants = allParticipants.filter((p) => p.hasVoted && p.mood);
  const currentIndex = votedParticipants.findIndex((p) => p.id === participant.id);

  const handlePrev = () => {
    if (currentIndex > 0) {
      onSelectParticipant(votedParticipants[currentIndex - 1]!);
    } else {
      onSelectParticipant(votedParticipants[votedParticipants.length - 1]!);
    }
  };

  const handleNext = () => {
    if (currentIndex < votedParticipants.length - 1) {
      onSelectParticipant(votedParticipants[currentIndex + 1]!);
    } else {
      onSelectParticipant(votedParticipants[0]!);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-8 flex flex-col items-center text-center overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Background ambient glow based on mood color */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-32 bg-blue-500/10 dark:bg-blue-500/20 blur-3xl rounded-full pointer-events-none" />

        {/* Top bar with counter & close button */}
        <div className="w-full flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800/80 z-10">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Modo Discussão • {currentIndex + 1} de {votedParticipants.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Participant Header */}
        <div className="flex flex-col items-center mt-6 z-10">
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold shadow-md mb-3 ${
              participant.avatarBg || "bg-blue-600 text-white"
            }`}
          >
            {getInitials(participant.name)}
          </div>
          <div className="flex items-center gap-1.5">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">
              {participant.name}
            </h2>
            {participant.isHost && (
              <span
                title="Facilitador da Sala"
                className="inline-flex items-center text-[11px] font-semibold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 px-2 py-0.5 rounded-full"
              >
                <Shield className="w-3 h-3 mr-1" />
                Host
              </span>
            )}
          </div>
        </div>

        {/* Giant Emoji & Mood Tag */}
        <div className="my-6 flex flex-col items-center z-10">
          <span className="text-7xl sm:text-8xl select-none filter drop-shadow-md animate-bounce-short">
            {moodOption?.emoji || "🙂"}
          </span>
          {moodOption && (
            <span
              className={`mt-4 inline-flex items-center px-4 py-1.5 rounded-full text-sm sm:text-base font-bold border shadow-sm ${moodOption.badgeClass}`}
            >
              Sentimento: {moodOption.label}
            </span>
          )}
        </div>

        {/* Reason / Desabafo Box */}
        <div className="w-full z-10">
          {participant.reason ? (
            <div className="bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-2xl p-5 text-left relative">
              <MessageSquareQuote className="w-6 h-6 text-slate-400 absolute top-4 left-4" />
              <div className="pl-8">
                <p className="text-xs uppercase tracking-wider font-semibold text-slate-400 mb-1">
                  Motivo compartilhado para a reunião:
                </p>
                <p className="text-base text-slate-800 dark:text-slate-100 font-normal leading-relaxed italic">
                  "{participant.reason}"
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 dark:bg-slate-800/40 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400 italic">
                Nenhum motivo escrito informado. Convide o colega para comentar verbalmente na
                chamada!
              </p>
            </div>
          )}
        </div>

        {/* Bottom Navigation */}
        <div className="w-full flex items-center justify-between mt-8 pt-4 border-t border-slate-100 dark:border-slate-800/80 z-10">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handlePrev}
            className="rounded-xl flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-200"
          >
            <ChevronLeft className="w-4 h-4" />
            Anterior
          </Button>

          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={onClose}
            className="rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900 font-medium px-5 cursor-pointer"
          >
            Voltar à Mesa
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleNext}
            className="rounded-xl flex items-center gap-1.5 cursor-pointer text-slate-700 dark:text-slate-200"
          >
            Próximo
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
