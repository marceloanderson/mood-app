import { useCallback, useEffect, useState } from "react";
import type { MoodId } from "@/lib/moods";
import type { Participant, RevealMode, RoomData, UserSession } from "@/lib/room-types";
import { generateUserId, getAvatarColor } from "@/lib/room-types";
import {
  createInitialRoom,
  getUserSession,
  isClientSide,
  loadRoom,
  saveRoom,
  saveUserSession,
  subscribeToRoomUpdates,
} from "@/lib/room-storage";

const SIMULATED_CANDIDATES = [
  {
    name: "Mariana R.",
    mood: "motivated" as MoodId,
    reason: "Adorei a sinergia da equipe e o ritmo das entregas!",
  },
  {
    name: "Lucas F.",
    mood: "happy" as MoodId,
    reason: "Sprint tranquila, todos os bloqueios resolvidos rapidamente.",
  },
  {
    name: "Beatriz M.",
    mood: "tired" as MoodId,
    reason: "Semana pesada com refatoração de código legado.",
  },
  {
    name: "Rodrigo P.",
    mood: "stressed" as MoodId,
    reason: "Deploy crítico na quarta-feira exigiu atenção redobrada.",
  },
  {
    name: "Juliana K.",
    mood: "neutral" as MoodId,
    reason: "Semana normal, sem grandes imprevistos ou destaques.",
  },
  {
    name: "Gabriel S.",
    mood: "motivated" as MoodId,
    reason: "Batemos a meta de qualidade da release!",
  },
];

export function useRoomState(roomId: string) {
  const [room, setRoom] = useState<RoomData | null>(null);
  const [session, setSession] = useState<UserSession | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Inicialização no lado do cliente
  useEffect(() => {
    if (!isClientSide()) return;

    let currentRoom = loadRoom(roomId);
    const currentSession = getUserSession(roomId);

    // Se a sala ainda não existe no storage (ex: link direto compartilhado),
    // criamos uma sala padrão amigável com mock data para receber o participante
    if (!currentRoom) {
      const roomName = roomId
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
      const created = createInitialRoom(roomId, roomName, "Facilitador");
      currentRoom = created.room;
      // Não sobrescreve a sessão caso o usuário esteja apenas visitando
    }

    setRoom(currentRoom);
    setSession(currentSession);
    setIsLoaded(true);

    // Subscrever para atualizações em tempo real entre abas
    const unsubscribe = subscribeToRoomUpdates(roomId, (updatedRoom) => {
      setRoom(updatedRoom);
    });

    return () => {
      unsubscribe();
    };
  }, [roomId]);

  // Entrar na sala com nome
  const joinRoom = useCallback(
    (name: string): UserSession => {
      const trimmedName = name.trim() || "Participante";
      const existingSession = getUserSession(roomId);
      const userId = existingSession?.userId || generateUserId();
      const isHost = existingSession?.isHost ?? false;

      const newSession: UserSession = {
        userId,
        userName: trimmedName,
        isHost,
      };

      saveUserSession(newSession, roomId);
      setSession(newSession);

      setRoom((prev) => {
        if (!prev) return prev;
        const exists = prev.participants.some((p) => p.id === userId);
        let updatedParticipants: Participant[];

        if (exists) {
          updatedParticipants = prev.participants.map((p) =>
            p.id === userId ? { ...p, name: trimmedName } : p,
          );
        } else {
          const newParticipant: Participant = {
            id: userId,
            name: trimmedName,
            isHost,
            hasVoted: false,
            joinedAt: Date.now(),
            avatarBg: getAvatarColor(trimmedName),
          };
          updatedParticipants = [...prev.participants, newParticipant];
        }

        const nextRoom: RoomData = {
          ...prev,
          updatedAt: Date.now(),
          participants: updatedParticipants,
        };
        saveRoom(nextRoom);
        return nextRoom;
      });

      return newSession;
    },
    [roomId],
  );

  // Registrar / alterar voto
  const submitVote = useCallback(
    (mood: MoodId, reason?: string) => {
      if (!session) return;

      setRoom((prev) => {
        if (!prev) return prev;

        const updatedParticipants = prev.participants.map((p) => {
          if (p.id === session.userId) {
            return {
              ...p,
              hasVoted: true,
              mood,
              reason: reason?.trim() || undefined,
              votedAt: Date.now(),
            };
          }
          return p;
        });

        // Se o modo for aberto (immediate), revela automaticamente
        const status = prev.revealMode === "immediate" ? "revealed" : prev.status;

        const nextRoom: RoomData = {
          ...prev,
          status,
          updatedAt: Date.now(),
          participants: updatedParticipants,
        };

        saveRoom(nextRoom);
        return nextRoom;
      });
    },
    [session],
  );

  // Revelar sentimentos (Facilitador)
  const revealSentiments = useCallback(() => {
    setRoom((prev) => {
      if (!prev) return prev;
      const nextRoom: RoomData = {
        ...prev,
        status: "revealed",
        updatedAt: Date.now(),
      };
      saveRoom(nextRoom);
      return nextRoom;
    });
  }, []);

  // Nova Rodada / Resetar (Facilitador)
  const resetRound = useCallback(() => {
    setRoom((prev) => {
      if (!prev) return prev;
      const nextRoom: RoomData = {
        ...prev,
        status: "voting",
        updatedAt: Date.now(),
        participants: prev.participants.map((p) => ({
          ...p,
          hasVoted: false,
          mood: undefined,
          reason: undefined,
          votedAt: undefined,
        })),
      };
      saveRoom(nextRoom);
      return nextRoom;
    });
  }, []);

  // Alternar modo de revelação
  const toggleRevealMode = useCallback(() => {
    setRoom((prev) => {
      if (!prev) return prev;
      const nextMode: RevealMode = prev.revealMode === "hidden" ? "immediate" : "hidden";
      const nextRoom: RoomData = {
        ...prev,
        revealMode: nextMode,
        status: nextMode === "immediate" ? "revealed" : prev.status,
        updatedAt: Date.now(),
      };
      saveRoom(nextRoom);
      return nextRoom;
    });
  }, []);

  // Alternar papel entre Host e Participante (para testes na mesma tela)
  const toggleHostRole = useCallback(() => {
    if (!session) return;
    const nextIsHost = !session.isHost;
    const nextSession: UserSession = {
      ...session,
      isHost: nextIsHost,
    };
    saveUserSession(nextSession, roomId);
    setSession(nextSession);

    setRoom((prev) => {
      if (!prev) return prev;
      const nextRoom: RoomData = {
        ...prev,
        participants: prev.participants.map((p) =>
          p.id === session.userId ? { ...p, isHost: nextIsHost } : p,
        ),
        updatedAt: Date.now(),
      };
      saveRoom(nextRoom);
      return nextRoom;
    });
  }, [session, roomId]);

  // Simular novo participante e voto para validação imediata
  const simulateNewVote = useCallback(() => {
    setRoom((prev) => {
      if (!prev) return prev;

      // Escolhe um candidato que ainda não esteja na sala ou gera um novo
      const availableCandidates = SIMULATED_CANDIDATES.filter(
        (c) => !prev.participants.some((p) => p.name === c.name),
      );

      const candidate =
        availableCandidates.length > 0
          ? availableCandidates[Math.floor(Math.random() * availableCandidates.length)]!
          : {
              name: `Colega ${prev.participants.length + 1}`,
              mood: (["motivated", "happy", "tired", "stressed", "neutral"][
                Math.floor(Math.random() * 5)
              ] || "happy") as MoodId,
              reason: "Participando da dinâmica ao vivo da equipe!",
            };

      const newParticipant: Participant = {
        id: "sim_" + Math.random().toString(36).substring(2, 9),
        name: candidate.name,
        isHost: false,
        hasVoted: true,
        mood: candidate.mood,
        reason: candidate.reason,
        votedAt: Date.now(),
        joinedAt: Date.now(),
        isSimulated: true,
        avatarBg: getAvatarColor(candidate.name),
      };

      const nextRoom: RoomData = {
        ...prev,
        updatedAt: Date.now(),
        participants: [...prev.participants, newParticipant],
      };

      saveRoom(nextRoom);
      return nextRoom;
    });
  }, []);

  // Encontra o participante atual
  const currentParticipant = room?.participants.find((p) => p.id === session?.userId) || null;

  return {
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
  };
}
