import { useEffect, useState } from "react";
import { Check, ChevronDown, ChevronUp, Edit3, MessageSquare, Send } from "lucide-react";
import { MOOD_OPTIONS, type MoodId, MOOD_BY_ID } from "@/lib/moods";
import type { Participant } from "@/lib/room-types";
import { Button } from "@/components/ui/button";

interface MoodDockProps {
  currentParticipant: Participant | null;
  onSubmitVote: (mood: MoodId, reason?: string) => void;
  isRevealed: boolean;
}

export function MoodDock({ currentParticipant, onSubmitVote, isRevealed }: MoodDockProps) {
  const [selectedMood, setSelectedMood] = useState<MoodId | null>(null);
  const [reason, setReason] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  // Sincroniza com o voto já registrado do participante
  useEffect(() => {
    if (currentParticipant?.mood) {
      setSelectedMood(currentParticipant.mood);
      setReason(currentParticipant.reason || "");
    }
  }, [currentParticipant?.mood, currentParticipant?.reason]);

  const handleSelectMood = (moodId: MoodId) => {
    setSelectedMood(moodId);
    setIsExpanded(true);
  };

  const handleConfirm = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedMood) return;
    onSubmitVote(selectedMood, reason);
    setIsExpanded(false);
  };

  const activeMoodOption = selectedMood ? MOOD_BY_ID[selectedMood] : null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none flex flex-col items-center p-3 sm:p-5">
      <div className="w-full max-w-3xl pointer-events-auto flex flex-col items-center">
        {/* Painel Expansível de Motivo / Desabafo */}
        {isExpanded && (
          <div className="w-full mb-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl p-4 sm:p-5 shadow-2xl shadow-slate-900/10">
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{activeMoodOption?.emoji}</span>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Sentimento selecionado:{" "}
                    <strong className="text-blue-600 dark:text-blue-400">
                      {activeMoodOption?.label}
                    </strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 p-1 rounded-lg"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleConfirm} className="flex flex-col gap-3">
                <div className="relative">
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Conte o motivo ou desabafo para discutir na reunião (Opcional)"
                    rows={2}
                    maxLength={300}
                    className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-800 transition-all resize-none"
                  />
                  <div className="absolute right-3 bottom-2.5 text-[11px] text-slate-400 pointer-events-none">
                    {reason.length}/300
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsExpanded(false)}
                    className="rounded-xl text-xs sm:text-sm text-slate-500 hover:text-slate-800"
                  >
                    Fechar
                  </Button>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!selectedMood}
                    className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs sm:text-sm px-4 py-2 shadow-sm flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    Confirmar Sentimento
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Dock Principal com os 6 Emojis */}
        <div className="w-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-3xl sm:rounded-full p-2 sm:p-2.5 shadow-2xl shadow-slate-900/15 flex flex-col sm:flex-row items-center justify-between gap-2">
          {/* Status do Voto do Usuário */}
          <div className="hidden md:flex items-center gap-2 pl-3 shrink-0">
            {currentParticipant?.hasVoted ? (
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {isRevealed ? (
                    <>
                      Seu voto:{" "}
                      <strong>
                        {activeMoodOption?.emoji} {activeMoodOption?.label}
                      </strong>
                    </>
                  ) : (
                    <>
                      Voto salvo:{" "}
                      <strong>
                        {activeMoodOption?.emoji} {activeMoodOption?.label}
                      </strong>{" "}
                      (Pronto ✓)
                    </>
                  )}
                </span>
                {!isRevealed && (
                  <button
                    type="button"
                    onClick={() => setIsExpanded(true)}
                    className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5 ml-1"
                  >
                    <Edit3 className="w-3 h-3" />
                    Alterar
                  </button>
                )}
              </div>
            ) : (
              <span className="text-xs text-slate-500 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                Escolha seu sentimento:
              </span>
            )}
          </div>

          {/* Grid de Botões dos Sentimentos */}
          <div className="grid grid-cols-6 gap-1.5 sm:gap-2 w-full sm:w-auto">
            {MOOD_OPTIONS.map((option) => {
              const isSelected = selectedMood === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSelectMood(option.id)}
                  title={`${option.emoji} ${option.label}`}
                  className={`group relative flex flex-col items-center justify-center p-2 sm:px-3 sm:py-2 rounded-2xl sm:rounded-full transition-all duration-200 cursor-pointer ${
                    isSelected
                      ? "bg-slate-100 dark:bg-slate-800 scale-105 ring-2 ring-blue-500 shadow-md"
                      : "hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:scale-105"
                  }`}
                >
                  <span className="text-2xl sm:text-3xl filter drop-shadow-sm transition-transform group-hover:scale-110">
                    {option.emoji}
                  </span>
                  <span
                    className={`text-[10px] sm:text-xs font-semibold mt-0.5 truncate max-w-[50px] sm:max-w-none ${
                      isSelected
                        ? "text-blue-600 dark:text-blue-400"
                        : "text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Botão de Toggle do Motivo em telas menores */}
          <div className="flex sm:hidden items-center justify-between w-full px-2 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
            <span className="text-[11px] text-slate-500">
              {currentParticipant?.hasVoted ? "✓ Voto registrado" : "Toque para votar"}
            </span>
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              className="text-xs text-blue-600 dark:text-blue-400 font-medium flex items-center gap-1 py-1"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              {isExpanded ? "Fechar motivo" : "Adicionar motivo"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
