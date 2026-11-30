import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Eye, RotateCcw, Sparkles, UserCheck, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { JoinRoomModal } from "@/components/room/JoinRoomModal";
import { MoodDock } from "@/components/room/MoodDock";
import { MoodSpotlightModal } from "@/components/room/MoodSpotlightModal";
import { ParticipantCard } from "@/components/room/ParticipantCard";
import { RoomHeader } from "@/components/room/RoomHeader";
import { TeamThermometerBar } from "@/components/room/TeamThermometerBar";
import { Button } from "@/components/ui/button";
import { useRoomState } from "@/hooks/use-room-state";
import type { Participant } from "@/lib/room-types";

export const Route = createFileRoute("/room/$roomId")({
  head: ({ params }) => ({
    meta: [
      { title: `Termômetro de Sentimentos — Sala ${params.roomId}` },
      {
        name: "description",
        content:
          "Dinâmica colaborativa de clima da equipe ao vivo. Vote no seu sentimento e acompanhe o termômetro do time em tempo real.",
      },
    ],
  }),
  component: RoomPage,
});

function RoomPage() {
  const { roomId } = Route.useParams();
  const {
    room,
    session,
    isLoaded,
    currentParticipant,
    joinRoom,
    submitVote,
    revealSentiments,
    resetRound,
    toggleRevealMode,
    toggleHostRole,
    simulateNewVote,
  } = useRoomState(roomId);

  const [spotlightParticipant, setSpotlightParticipant] = useState<Participant | null>(null);

  // Se o usuário ainda não tiver nome salvo na sessão, solicita o nome
  const showJoinModal = isLoaded && !session?.userName;

  if (!isLoaded || !room) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500">Carregando sala ao vivo...</p>
        </div>
      </div>
    );
  }

  const isRevealed = room.status === "revealed" || room.revealMode === "immediate";
  const votedCount = room.participants.filter((p) => p.hasVoted).length;
  const canReveal = votedCount > 0;
  const isHost = session?.isHost ?? false;

  const handleReveal = () => {
    revealSentiments();
    toast.success("Sentimentos revelados para todos!", {
      description: "Agora você pode clicar nos cards para abrir o modo de discussão.",
    });
  };

  const handleReset = () => {
    resetRound();
    setSpotlightParticipant(null);
    toast.info("Nova rodada iniciada!", {
      description: "Os votos foram resetados. Todos podem votar novamente.",
    });
  };

  const handleSimulate = () => {
    simulateNewVote();
    toast.success("Simulação de participante realizada!", {
      description: "Novo voto registrado para testar a sincronização ao vivo.",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col pb-36">
      {/* 1. Header da Sala */}
      <RoomHeader
        roomName={room.name}
        roomId={roomId}
        participantCount={room.participants.length}
        revealMode={room.revealMode}
        status={room.status}
        isHost={isHost}
        onToggleMode={isHost ? toggleRevealMode : undefined}
        onToggleRole={toggleHostRole}
      />

      {/* 2. Área Central: Mesa da Equipe */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col">
        {/* Termômetro Geral (Barra de progresso se revelado ou modo aberto com votos) */}
        {isRevealed && <TeamThermometerBar participants={room.participants} />}

        {/* Barra de Controles do Facilitador (Centro da Mesa) */}
        {isHost && (
          <div className="w-full mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm border border-indigo-100 dark:border-indigo-900">
                👑
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                  Painel do Facilitador
                </h2>
                <p className="text-xs text-slate-500">
                  {votedCount} de {room.participants.length} pessoas já votaram nesta rodada.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              {!isRevealed ? (
                <Button
                  type="button"
                  onClick={handleReveal}
                  disabled={!canReveal}
                  size="lg"
                  className="w-full sm:w-auto h-12 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm sm:text-base shadow-md shadow-indigo-500/20 px-6 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Eye className="w-5 h-5" />
                  Revelar Sentimentos
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleReset}
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto h-12 rounded-2xl border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-sm sm:text-base px-6 cursor-pointer flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-5 h-5" />
                  Nova Rodada / Resetar
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Mesa Virtual: Grid de Participantes */}
        <section aria-label="Mesa de participantes" className="w-full">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-slate-400" />
              Mesa da Equipe ({room.participants.length})
            </h3>
            {isRevealed && (
              <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                💡 Dica: Clique no card de alguém para abrir o Modo Discussão
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {room.participants.map((participant) => (
              <ParticipantCard
                key={participant.id}
                participant={participant}
                roomStatus={room.status}
                revealMode={room.revealMode}
                isCurrentUser={participant.id === session?.userId}
                onOpenSpotlight={(p) => {
                  if (isRevealed && p.hasVoted) {
                    setSpotlightParticipant(p);
                  }
                }}
              />
            ))}
          </div>
        </section>
      </main>

      {/* 3. Rodapé / Dock Inferior: Painel de Voto */}
      <MoodDock
        currentParticipant={currentParticipant}
        onSubmitVote={(mood, reason) => {
          submitVote(mood, reason);
          toast.success("Sentimento salvo!", {
            description:
              room.revealMode === "hidden"
                ? "Seu voto está seguro como carta virada até a revelação."
                : "Seu voto já está visível para o time.",
          });
        }}
        isRevealed={isRevealed}
      />

      {/* 4. Botão Discreto de Simulação / Teste Imediato */}
      <div className="fixed bottom-24 right-4 sm:bottom-28 sm:right-6 z-20 flex flex-col items-end gap-2">
        <button
          type="button"
          onClick={handleSimulate}
          title="Simular a entrada e voto de um novo colega para testar em tempo real"
          className="group flex items-center gap-2 bg-white/90 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-full px-3.5 py-2 text-xs font-semibold shadow-lg backdrop-blur-md transition-all duration-200 hover:scale-105 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500 group-hover:rotate-12 transition-transform" />
          <UserPlus className="w-3.5 h-3.5 text-blue-500" />
          <span>Simular novo voto</span>
        </button>
      </div>

      {/* Modal de Entrada para quem entra via link direto sem nome */}
      {showJoinModal && (
        <JoinRoomModal
          roomName={room.name}
          onJoin={(name) => {
            joinRoom(name);
            toast.success(`Bem-vindo à sala, ${name}!`);
          }}
        />
      )}

      {/* Modal de Discussão (Spotlight) */}
      {spotlightParticipant && (
        <MoodSpotlightModal
          participant={spotlightParticipant}
          allParticipants={room.participants}
          onClose={() => setSpotlightParticipant(null)}
          onSelectParticipant={(p) => setSpotlightParticipant(p)}
        />
      )}
    </div>
  );
}
