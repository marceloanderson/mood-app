import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  BarChart3,
  Clock,
  Eye,
  EyeOff,
  RotateCcw,
  Sparkles,
  UserCheck,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { MoodDashboard } from "@/components/MoodDashboard";
import { JoinRoomModal } from "@/components/room/JoinRoomModal";
import { MoodDock } from "@/components/room/MoodDock";
import { MoodSpotlightModal } from "@/components/room/MoodSpotlightModal";
import { ParticipantCard } from "@/components/room/ParticipantCard";
import { RoomHeader } from "@/components/room/RoomHeader";
import { TeamThermometerBar } from "@/components/room/TeamThermometerBar";
import { Button } from "@/components/ui/button";
import { useRoomState } from "@/hooks/use-room-state";
import { participantsToMoodEntries } from "@/lib/moods";
import type { Participant } from "@/lib/room-types";
import { cn } from "@/lib/utils";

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

type RoomTab = "table" | "dashboard";

function RoomPage() {
  const { roomId } = Route.useParams();
  const {
    room,
    session,
    isLoaded,
    isHost,
    currentParticipant,
    joinRoom,
    submitVote,
    revealSentiments,
    resetRound,
    toggleRevealMode,
    simulateNewVote,
  } = useRoomState(roomId);

  const [activeTab, setActiveTab] = useState<RoomTab>("table");
  const [spotlightParticipant, setSpotlightParticipant] = useState<Participant | null>(null);

  // Se o usuário ainda não tiver nome salvo na sessão, solicita o nome
  const showJoinModal = isLoaded && !session?.userName;

  if (!isLoaded || !room) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-medium text-slate-500">Conectando à sala no servidor...</p>
        </div>
      </div>
    );
  }

  const isRevealed = room.status === "revealed" || room.revealMode === "immediate";
  const votedCount = room.participants.filter((p) => p.hasVoted).length;
  const canReveal = votedCount > 0;

  const handleReveal = async () => {
    try {
      await revealSentiments();
      toast.success("Sentimentos revelados para todos no servidor!", {
        description:
          "Agora você pode conferir a Visão da Equipe com gráficos e o Mural de Comentários.",
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao revelar sentimentos.";
      toast.error(message);
    }
  };

  const handleReset = async () => {
    try {
      await resetRound();
      setSpotlightParticipant(null);
      setActiveTab("table");
      toast.info("Nova rodada iniciada!", {
        description: "Os votos foram resetados no servidor. Todos podem votar novamente.",
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao reiniciar rodada.";
      toast.error(message);
    }
  };

  const handleSimulate = () => {
    simulateNewVote();
    toast.success("Simulação de participante realizada!", {
      description: "Novo voto registrado para testar a sincronização ao vivo.",
    });
  };

  const roomEntries = isRevealed ? participantsToMoodEntries(room.participants) : [];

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
      />

      {/* 2. Barra de Navegação entre Visões da Sala */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2 flex justify-center">
        <div className="inline-flex items-center p-1 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("table")}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              activeTab === "table"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100",
            )}
          >
            <UserCheck className="w-4 h-4" />
            <span>Mesa da Equipe ({room.participants.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              activeTab === "dashboard"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100",
            )}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Visão da Equipe & Mural</span>
            {isRevealed && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />}
          </button>
        </div>
      </div>

      {/* 3. Área Central */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col">
        {activeTab === "table" ? (
          /* ========================================================================= */
          /* ABA 1: A MESA VIRTUAL DA EQUIPE                                           */
          /* ========================================================================= */
          <>
            {/* Termômetro Geral Compacto (Barra de progresso se revelado) */}
            {isRevealed && <TeamThermometerBar participants={room.participants} />}

            {/* Painel do Facilitador (EXCLUSIVO PARA O HOST) */}
            {isHost ? (
              <div className="w-full mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-sm border border-indigo-100 dark:border-indigo-900">
                    👑
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                        Painel do Facilitador
                      </h2>
                      <span className="text-[10px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 px-2 py-0.5 rounded-full">
                        Você é o Host
                      </span>
                    </div>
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
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      <Button
                        type="button"
                        onClick={() => setActiveTab("dashboard")}
                        variant="secondary"
                        size="lg"
                        className="rounded-2xl h-12 font-semibold text-xs sm:text-sm px-4 cursor-pointer flex items-center gap-1.5"
                      >
                        <BarChart3 className="w-4 h-4" />
                        Ver Mural
                      </Button>
                      <Button
                        type="button"
                        onClick={handleReset}
                        variant="outline"
                        size="lg"
                        className="rounded-2xl h-12 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 font-bold text-sm px-5 cursor-pointer flex items-center justify-center gap-2"
                      >
                        <RotateCcw className="w-4 h-4" />
                        Nova Rodada
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Painel do Participante (QUANDO NÃO FOR O HOST) */
              <div className="w-full mb-8 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-100 dark:border-blue-900">
                    👥
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
                        Visão do Participante
                      </h2>
                      <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 px-2 py-0.5 rounded-full">
                        Membro da Reunião
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {isRevealed
                        ? "Os sentimentos foram revelados pelo facilitador! Clique nos cards para abrir a discussão."
                        : `Votação em andamento: ${votedCount} de ${room.participants.length} colegas já votaram.`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  {!isRevealed ? (
                    <div className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs font-semibold">
                      <Clock className="w-3.5 h-3.5 animate-spin" />
                      <span>Aguardando o facilitador revelar...</span>
                    </div>
                  ) : (
                    <Button
                      type="button"
                      onClick={() => setActiveTab("dashboard")}
                      variant="secondary"
                      size="sm"
                      className="rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      <BarChart3 className="w-3.5 h-3.5 mr-1" />
                      Ver Mural de Comentários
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
          </>
        ) : (
          /* ========================================================================= */
          /* ABA 2: VISÃO DA EQUIPE (GRÁFICOS E MURAL DE COMENTÁRIOS DA REUNIÃO)        */
          /* ========================================================================= */
          <div className="w-full max-w-4xl mx-auto space-y-6">
            {!isRevealed ? (
              <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm text-center flex flex-col items-center">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
                  <EyeOff className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  Sentimentos ainda não revelados
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md">
                  Esta sala está configurada no modo oculto (estilo Poker). Os gráficos consolidados
                  e o Mural de Comentários serão liberados assim que o facilitador revelar os votos.
                </p>
                <div className="mt-6 flex items-center gap-3">
                  <Button
                    type="button"
                    onClick={() => setActiveTab("table")}
                    variant="outline"
                    className="rounded-2xl"
                  >
                    Voltar para a Mesa
                  </Button>
                  {isHost && canReveal && (
                    <Button
                      type="button"
                      onClick={handleReveal}
                      className="rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold flex items-center gap-1.5"
                    >
                      <Eye className="w-4 h-4" />
                      Revelar Sentimentos Agora
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <MoodDashboard
                entries={roomEntries}
                now={Date.now()}
                title={`Clima da Sala: ${room.name}`}
                subtitle="Gráficos e mural de desabafos compartilhados pelos participantes nesta reunião"
                emptyCommentsMessage="Nenhum participante compartilhou um comentário por escrito nesta rodada."
              />
            )}
          </div>
        )}
      </main>

      {/* 4. Rodapé / Dock Inferior: Painel de Voto */}
      <MoodDock
        currentParticipant={currentParticipant}
        onSubmitVote={(mood, reason) => {
          submitVote(mood, reason);
          toast.success("Sentimento salvo!", {
            description:
              room.revealMode === "hidden"
                ? "Seu voto está seguro no servidor até a revelação pelo facilitador."
                : "Seu voto já está visível para o time.",
          });
        }}
        isRevealed={isRevealed}
      />

      {/* 5. Botão Discreto de Simulação / Teste Imediato */}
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
            void joinRoom(name);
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
