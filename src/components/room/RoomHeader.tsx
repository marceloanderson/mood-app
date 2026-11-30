import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, Copy, Eye, EyeOff, Flame, ShieldCheck, User, Users } from "lucide-react";
import { toast } from "sonner";
import type { RevealMode, RoomStatus } from "@/lib/room-types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface RoomHeaderProps {
  roomName: string;
  roomId: string;
  participantCount: number;
  revealMode: RevealMode;
  status: RoomStatus;
  isHost: boolean;
  onToggleMode?: () => void;
  onToggleRole?: () => void;
}

export function RoomHeader({
  roomName,
  participantCount,
  revealMode,
  isHost,
  onToggleMode,
  onToggleRole,
}: RoomHeaderProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      if (typeof window !== "undefined") {
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        toast.success("Link copiado para a área de transferência!", {
          description: "Envie para o seu time no Google Meet, Zoom ou Teams.",
        });
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      toast.error("Não foi possível copiar o link automaticamente.");
    }
  };

  return (
    <header className="w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 sticky top-0 z-40 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 sm:py-4 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Lado Esquerdo: Identidade da Sala e Marca */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <Link
            to="/"
            className="flex items-center gap-2 group transition-opacity hover:opacity-85"
            title="Voltar ao início"
          >
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Flame className="w-5 h-5" />
            </div>
          </Link>

          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 max-w-[200px] sm:max-w-xs md:max-w-sm truncate">
                {roomName}
              </h1>
              {isHost && (
                <span
                  title="Você é o Facilitador desta sala"
                  className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 rounded-full"
                >
                  <ShieldCheck className="w-3 h-3" />
                  Facilitador
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <Users className="w-3.5 h-3.5" />
                {participantCount}{" "}
                {participantCount === 1 ? "participante online" : "participantes online"}
              </span>
            </div>
          </div>

          {/* Botão de alternar papel para facilitar testes no header mobile */}
          {onToggleRole && (
            <button
              type="button"
              onClick={onToggleRole}
              title={
                isHost
                  ? "Alternar para visão de Participante"
                  : "Alternar para visão de Facilitador"
              }
              className="md:hidden text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-1 flex items-center gap-1"
            >
              <User className="w-3 h-3" />
              {isHost ? "Host" : "Membro"}
            </button>
          )}
        </div>

        {/* Lado Direito: Modos, Ações e Compartilhamento */}
        <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto justify-end flex-wrap">
          {/* Badge / Toggle de Modo */}
          {isHost && onToggleMode ? (
            <button
              type="button"
              onClick={onToggleMode}
              title="Clique para alternar o modo de revelação"
              className="group inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border transition-all cursor-pointer bg-slate-100 hover:bg-slate-200/80 text-slate-700 border-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700"
            >
              {revealMode === "hidden" ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Modo Oculto (Poker)</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Modo Aberto (Ao Vivo)</span>
                </>
              )}
              <span className="text-[10px] text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300">
                (alterar)
              </span>
            </button>
          ) : (
            <Badge
              variant="secondary"
              className="flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border border-slate-200 dark:border-slate-800"
            >
              {revealMode === "hidden" ? (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Modo Oculto (Estilo Poker)</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Modo Aberto (Tempo Real)</span>
                </>
              )}
            </Badge>
          )}

          {/* Alternar papel (Desktop) */}
          {onToggleRole && (
            <button
              type="button"
              onClick={onToggleRole}
              title={
                isHost
                  ? "Alternar para visão de Participante"
                  : "Alternar para visão de Facilitador"
              }
              className="hidden md:inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 transition-colors"
            >
              <User className="w-3.5 h-3.5" />
              <span>{isHost ? "Ver como Participante" : "Tornar-se Host"}</span>
            </button>
          )}

          {/* Botão em destaque: Copiar Link de Convite */}
          <Button
            type="button"
            onClick={handleCopyLink}
            size="sm"
            className={`cursor-pointer font-medium transition-all duration-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm shadow-sm ${
              copied
                ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                : "bg-blue-600 hover:bg-blue-700 text-white"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 mr-1.5" />
                Link Copiado!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 mr-1.5" />
                Copiar Link de Convite
              </>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
