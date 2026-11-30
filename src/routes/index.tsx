import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Eye,
  EyeOff,
  Flame,
  HelpCircle,
  LogIn,
  MessageSquare,
  PlusCircle,
  ShieldCheck,
  SmilePlus,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { MoodDashboard } from "@/components/MoodDashboard";
import { WeeklyMoodForm } from "@/components/WeeklyMoodForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  MOOD_BY_ID,
  SSR_REFERENCE_TIME,
  createInitialMoodEntries,
  createMoodEntry,
  loadStoredMoodEntries,
  saveMoodEntries,
  type MoodEntry,
  type MoodId,
} from "@/lib/moods";
import { createInitialRoom } from "@/lib/room-storage";
import { generateRoomId, generateUserId, type RevealMode } from "@/lib/room-types";
import { createRoomServerFn } from "@/lib/room-actions";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Termômetro de Sentimentos — Alinhe o clima da sua equipe ao vivo" },
      {
        name: "description",
        content:
          "Aplicação web colaborativa estilo Planning Poker para dinâmicas ao vivo em reuniões de equipe (Google Meet, Zoom, Teams). Zero atrito, sem login obrigatório.",
      },
      { property: "og:title", content: "Termômetro de Sentimentos" },
      {
        property: "og:description",
        content:
          "Alinhe o clima da sua equipe ao vivo em segundos. Crie uma sala, compartilhe o link e discuta os sentimentos do time.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LobbyPage,
});

type ActiveView = "room" | "team_dashboard";

function LobbyPage() {
  const navigate = useNavigate();

  // Alternador de visão principal: Sala ao Vivo vs Visão da Equipe & Mural
  const [activeView, setActiveView] = useState<ActiveView>("room");

  // Estados do formulário de criação de sala
  const [hostName, setHostName] = useState("");
  const [roomName, setRoomName] = useState("");
  const [revealMode, setRevealMode] = useState<RevealMode>("hidden");
  const [errors, setErrors] = useState<{ hostName?: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estado opcional para entrar em sala existente por código
  const [showJoinOption, setShowJoinOption] = useState(false);
  const [joinCode, setJoinCode] = useState("");

  // Estados da Visão da Equipe (Dashboard & Mural)
  const [now, setNow] = useState<number>(SSR_REFERENCE_TIME);
  const [entries, setEntries] = useState<MoodEntry[]>(() =>
    createInitialMoodEntries(SSR_REFERENCE_TIME),
  );
  const [showRegisterForm, setShowRegisterForm] = useState(false);

  useEffect(() => {
    const currentNow = Date.now();
    setNow(currentNow);
    const stored = loadStoredMoodEntries();
    if (stored !== null) {
      setEntries(stored);
    } else {
      setEntries(createInitialMoodEntries(currentNow));
    }
  }, []);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = hostName.trim();
    if (!trimmedName) {
      setErrors({ hostName: "Por favor, informe seu nome para continuar." });
      return;
    }

    setIsSubmitting(true);
    try {
      const finalRoomName = roomName.trim() || "Retro da Equipe";
      const newRoomId = generateRoomId(finalRoomName);
      const hostUserId = generateUserId();

      // Cria a sala a nível de servidor e salva localmente
      await createRoomServerFn({
        data: {
          roomId: newRoomId,
          roomName: finalRoomName,
          hostName: trimmedName,
          revealMode,
          hostId: hostUserId,
        },
      });

      // Cria a cópia local vinculando o mesmo hostId
      createInitialRoom(newRoomId, finalRoomName, trimmedName, revealMode, hostUserId);

      toast.success("Sala criada no servidor com sucesso!", {
        description: "Você foi definido como Facilitador. Redirecionando para a sala...",
      });

      // Redireciona para /room/:roomId
      navigate({
        to: "/room/$roomId",
        params: { roomId: newRoomId },
      });
    } catch (err) {
      console.error(err);
      toast.error("Ocorreu um erro ao criar a sala no servidor. Tente novamente.");
      setIsSubmitting(false);
    }
  };

  const handleJoinExisting = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = joinCode.trim().replace(/^.*\/room\//, "");
    if (!cleanCode) {
      toast.error("Informe o código ou link da sala.");
      return;
    }
    navigate({
      to: "/room/$roomId",
      params: { roomId: cleanCode },
    });
  };

  const handleRegisterWeeklyMood = (payload: {
    mood: MoodId;
    comment: string;
    anonymous: boolean;
  }) => {
    const currentNow = Date.now();
    const nextEntry = createMoodEntry({ ...payload, now: currentNow });
    const nextEntries = [nextEntry, ...entries];
    setNow(currentNow);
    setEntries(nextEntries);
    saveMoodEntries(nextEntries);
    setShowRegisterForm(false);

    const moodOption = MOOD_BY_ID[payload.mood];
    toast.success(`${moodOption.emoji} Sentimento registrado!`, {
      description: "Seu comentário foi publicado no Mural de Comentários.",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col justify-between selection:bg-blue-500 selection:text-white">
      {/* Background Decorative Gradient Orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-b from-blue-400/15 via-indigo-300/10 to-transparent blur-3xl rounded-full" />
        <div className="absolute top-1/3 -left-20 w-80 h-80 bg-emerald-400/10 blur-3xl rounded-full" />
        <div className="absolute bottom-10 right-0 w-80 h-80 bg-indigo-500/10 blur-3xl rounded-full" />
      </div>

      {/* Header com Navegação por Abas */}
      <header className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 flex flex-col sm:flex-row items-center justify-between gap-4 z-20">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
            <Flame className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <div>
            <span className="font-bold text-lg sm:text-xl tracking-tight text-slate-900 dark:text-slate-100">
              Termômetro de Sentimentos
            </span>
          </div>
        </div>

        {/* Seletor de Modo Central: Sala ao Vivo vs Visão da Equipe & Mural */}
        <div className="flex items-center p-1 rounded-2xl bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveView("room")}
            className={cn(
              "flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              activeView === "room"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100",
            )}
          >
            <Flame className="w-4 h-4" />
            <span>Sala ao Vivo (Poker)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveView("team_dashboard")}
            className={cn(
              "flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer",
              activeView === "team_dashboard"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100",
            )}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Visão da Equipe & Mural</span>
          </button>
        </div>

        {/* Lado Direito */}
        <div className="hidden sm:flex items-center gap-2">
          {activeView === "room" && (
            <button
              type="button"
              onClick={() => setShowJoinOption(!showJoinOption)}
              className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors px-3 py-1.5 rounded-full hover:bg-white/60 dark:hover:bg-slate-900/60 flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>{showJoinOption ? "Criar Nova Sala" : "Entrar com Código"}</span>
            </button>
          )}

          {activeView === "team_dashboard" && (
            <Button
              type="button"
              size="sm"
              onClick={() => setShowRegisterForm(!showRegisterForm)}
              className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 font-medium text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{showRegisterForm ? "Fechar formulário" : "Registrar meu sentimento"}</span>
            </Button>
          )}
        </div>
      </header>

      {/* Conteúdo Central */}
      <main className="relative flex-1 flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-6 sm:py-10 z-10 w-full max-w-7xl mx-auto">
        {activeView === "room" ? (
          /* ========================================================================= */
          /* ABA 1: CRIAR SALA AO VIVO / ENTRAR COM CÓDIGO (PLANNING POKER ONLINE)     */
          /* ========================================================================= */
          <>
            <div className="w-full max-w-xl flex flex-col items-center text-center mb-8">
              {/* Badge superior */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/80 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-4 shadow-xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Dinâmica Colaborativa ao Vivo para Equipes</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
                Termômetro de Sentimentos
              </h1>
              <p className="mt-3 text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
                Alinhe o clima da sua equipe ao vivo em segundos.
              </p>
            </div>

            {/* Card Principal do Formulário */}
            <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-xl shadow-slate-900/5 relative overflow-hidden transition-all">
              {!showJoinOption ? (
                /* Formulário: Criar Sala */
                <form onSubmit={handleCreateRoom} className="flex flex-col gap-5">
                  {/* Campo 1: Seu Nome */}
                  <div>
                    <label
                      htmlFor="host-name"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2 text-left"
                    >
                      Seu Nome <span className="text-rose-500">*</span>
                    </label>
                    <Input
                      id="host-name"
                      type="text"
                      placeholder="Ex: Mariana Silva"
                      value={hostName}
                      onChange={(e) => {
                        setHostName(e.target.value);
                        if (errors.hostName) setErrors({});
                      }}
                      autoFocus
                      className="h-12 rounded-2xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-4 text-base focus-visible:ring-2 focus-visible:ring-blue-500"
                    />
                    {errors.hostName && (
                      <p className="text-xs text-rose-500 mt-1.5 text-left font-medium">
                        {errors.hostName}
                      </p>
                    )}
                  </div>

                  {/* Campo 2: Nome da Sala / Equipe */}
                  <div>
                    <label
                      htmlFor="room-name"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2 text-left"
                    >
                      Nome da Sala / Equipe
                    </label>
                    <Input
                      id="room-name"
                      type="text"
                      placeholder="Ex: Retro Sprint 42"
                      value={roomName}
                      onChange={(e) => setRoomName(e.target.value)}
                      className="h-12 rounded-2xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-4 text-base focus-visible:ring-2 focus-visible:ring-blue-500"
                    />
                    <p className="text-[11px] text-slate-400 mt-1 text-left">
                      Opcional. Se vazio, usaremos "Retro da Equipe".
                    </p>
                  </div>

                  {/* Campo 3: Modo de Revelação */}
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2.5 text-left">
                      Modo de Revelação
                    </span>

                    <div className="grid grid-cols-1 gap-2.5">
                      {/* Opção 1: Estilo Poker (Padrão) */}
                      <label
                        className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer text-left ${
                          revealMode === "hidden"
                            ? "bg-blue-50/70 dark:bg-blue-950/40 border-blue-500 ring-1 ring-blue-500"
                            : "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="revealMode"
                          value="hidden"
                          checked={revealMode === "hidden"}
                          onChange={() => setRevealMode("hidden")}
                          className="mt-1 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5 font-semibold text-sm text-slate-900 dark:text-slate-100">
                            <EyeOff className="w-4 h-4 text-indigo-500 shrink-0" />
                            <span>Oculto até o facilitador revelar (Estilo Poker)</span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Votos ficam virados como cartas até você clicar em "Revelar".
                            Recomendado para reuniões sem viés.
                          </p>
                        </div>
                      </label>

                      {/* Opção 2: Aberto em Tempo Real */}
                      <label
                        className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all cursor-pointer text-left ${
                          revealMode === "immediate"
                            ? "bg-blue-50/70 dark:bg-blue-950/40 border-blue-500 ring-1 ring-blue-500"
                            : "bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-slate-300"
                        }`}
                      >
                        <input
                          type="radio"
                          name="revealMode"
                          value="immediate"
                          checked={revealMode === "immediate"}
                          onChange={() => setRevealMode("immediate")}
                          className="mt-1 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5 font-semibold text-sm text-slate-900 dark:text-slate-100">
                            <Eye className="w-4 h-4 text-emerald-500 shrink-0" />
                            <span>Aberto em tempo real</span>
                          </div>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            Os sentimentos e comentários aparecem imediatamente na mesa assim que
                            cada pessoa vota.
                          </p>
                        </div>
                      </label>
                    </div>
                  </div>

                  {/* Botão Principal: Criar Sala e Gerar Link */}
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    size="lg"
                    className="w-full h-13 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-base shadow-lg shadow-blue-500/25 cursor-pointer flex items-center justify-center gap-2 mt-2 transition-all hover:scale-[1.01]"
                  >
                    <span>Criar Sala e Gerar Link</span>
                    <ArrowRight className="w-5 h-5" />
                  </Button>

                  <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Zero atrito: sem login obrigatório. Link pronto para compartilhar.</span>
                  </div>
                </form>
              ) : (
                /* Formulário Secundário: Entrar com Código */
                <form onSubmit={handleJoinExisting} className="flex flex-col gap-5 text-left">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">
                      Entrar em uma Sala Existente
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                      Cole o código da sala ou a URL completa que recebeu do seu facilitador.
                    </p>

                    <label
                      htmlFor="join-code"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-2"
                    >
                      Código ou Link da Sala
                    </label>
                    <Input
                      id="join-code"
                      type="text"
                      placeholder="Ex: retro-sprint-42-x7k9 ou /room/..."
                      value={joinCode}
                      onChange={(e) => setJoinCode(e.target.value)}
                      autoFocus
                      className="h-12 rounded-2xl border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-4 text-base focus-visible:ring-2 focus-visible:ring-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowJoinOption(false)}
                      className="rounded-2xl h-12 flex-1 border-slate-200"
                    >
                      Voltar
                    </Button>
                    <Button
                      type="submit"
                      size="lg"
                      className="rounded-2xl h-12 flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold"
                    >
                      Entrar na Sala
                    </Button>
                  </div>
                </form>
              )}
            </div>

            {/* 3 Passos Rápidos Como Funciona */}
            <div className="mt-12 w-full max-w-3xl grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-sm border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 text-center flex flex-col items-center">
                <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 flex items-center justify-center font-black text-sm mb-3">
                  1
                </div>
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-1">
                  Crie & Compartilhe
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Gere a sala em 1 clique e envie o link no chat do Google Meet, Zoom ou Teams.
                </p>
              </div>

              <div className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-sm border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 text-center flex flex-col items-center">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-black text-sm mb-3">
                  2
                </div>
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-1">
                  Votação Interativa
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Cada pessoa escolhe seu humor e expressa desabafos de forma descontraída.
                </p>
              </div>

              <div className="bg-white/70 dark:bg-slate-900/50 backdrop-blur-sm border border-slate-200/80 dark:border-slate-800 rounded-3xl p-5 text-center flex flex-col items-center">
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-sm mb-3">
                  3
                </div>
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-1">
                  Revele & Conduza
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Compartilhe a tela, veja o termômetro percentual e abra o spotlight para discutir.
                </p>
              </div>
            </div>
          </>
        ) : (
          /* ========================================================================= */
          /* ABA 2: VISÃO DA EQUIPE (GRÁFICOS E MURAL DE COMENTÁRIOS)                   */
          /* ========================================================================= */
          <div className="w-full max-w-4xl space-y-6 animate-in fade-in duration-300">
            {/* Header da Visão da Equipe */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Visão Consolidada
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
                  Visão da Equipe
                </h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Acompanhe os gráficos de distribuição do humor e todas as reflexões do mural.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  onClick={() => setShowRegisterForm(!showRegisterForm)}
                  className="rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs sm:text-sm px-4 py-2.5 shadow-sm flex items-center gap-2 cursor-pointer"
                >
                  <SmilePlus className="w-4 h-4" />
                  <span>{showRegisterForm ? "Fechar Formulário" : "Registrar Meu Sentimento"}</span>
                </Button>
              </div>
            </div>

            {/* Formulário Retrátil para Registrar Sentimento Individual */}
            {showRegisterForm && (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-md animate-in slide-in-from-top-4 duration-300">
                <WeeklyMoodForm onSubmit={handleRegisterWeeklyMood} />
              </div>
            )}

            {/* Componente MoodDashboard com Gráficos e Mural de Comentários */}
            <MoodDashboard
              entries={entries}
              now={now}
              title="Clima Geral da Equipe"
              subtitle="Porcentagens consolidadas baseadas nos registros dos participantes"
              emptyCommentsMessage="Nenhum comentário compartilhado ainda no mural. Registre o seu acima!"
            />
          </div>
        )}
      </main>

      {/* Footer Simples */}
      <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
        <p>Termômetro de Sentimentos • Otimizado para reuniões ágeis e deploy na Vercel.</p>
      </footer>
    </div>
  );
}
