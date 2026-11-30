import { useCallback, useEffect, useRef, useState } from "react";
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
import {
  getRoomServerFn,
  joinRoomServerFn,
  resetRoundServerFn,
  revealSentimentsServerFn,
  submitVoteServerFn,
} from "@/lib/room-actions";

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
  const isSyncingRef = useRef(false);

  // 1. Inicialização e busca no Servidor
  useEffect(() => {
    if (!isClientSide()) return;

    let isMounted = true;
    const localSession = getUserSession(roomId);
    const localRoom = loadRoom(roomId);

    if (localRoom) {
      setRoom(localRoom);
    }
    setSession(localSession);

    async function fetchServerRoom() {
      try {
        const serverRoom = await getRoomServerFn({ data: { roomId } });
        if (!isMounted) return;

        if (serverRoom) {
          setRoom(serverRoom);
          saveRoom(serverRoom);

          // Atualiza a flag de isHost com base na autoridade do servidor
          if (localSession) {
            const isHost = serverRoom.hostId === localSession.userId;
            if (localSession.isHost !== isHost) {
              const updatedSession = { ...localSession, isHost };
              setSession(updatedSession);
              saveUserSession(updatedSession, roomId);
            }
          }
        } else if (!localRoom) {
          // Se não há sala nem no servidor nem localmente, inicializa uma sala padrão
          const roomName = roomId
            .split("-")
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");
          const created = createInitialRoom(roomId, roomName, "Facilitador");
          setRoom(created.room);
        }
      } catch (err) {
        console.warn("Erro ao buscar sala no servidor, mantendo versão local:", err);
      } finally {
        if (isMounted) setIsLoaded(true);
      }
    }

    void fetchServerRoom();

    // 2. Inscrição em BroadcastChannel local para abas no mesmo computador
    const unsubscribeBroadcast = subscribeToRoomUpdates(roomId, (updatedRoom) => {
      setRoom(updatedRoom);
    });

    // 3. Polling em tempo real entre diferentes notebooks / dispositivos
    const pollInterval = setInterval(async () => {
      if (document.visibilityState !== "visible" || isSyncingRef.current) return;
      try {
        const serverRoom = await getRoomServerFn({ data: { roomId } });
        if (!serverRoom || !isMounted) return;

        setRoom((prev) => {
          if (!prev || serverRoom.updatedAt > prev.updatedAt) {
            saveRoom(serverRoom);
            return serverRoom;
          }
          return prev;
        });
      } catch {
        // Silently retry on next tick
      }
    }, 1500);

    return () => {
      isMounted = false;
      unsubscribeBroadcast();
      clearInterval(pollInterval);
    };
  }, [roomId]);

  // 2. Entrar na sala com nome (salva localmente e no Servidor)
  const joinRoom = useCallback(
    async (name: string): Promise<UserSession> => {
      const trimmedName = name.trim() || "Participante";
      const existingSession = getUserSession(roomId);
      const userId = existingSession?.userId || generateUserId();
      const currentHostId = room?.hostId;
      const isHost = currentHostId ? currentHostId === userId : (existingSession?.isHost ?? false);

      const newSession: UserSession = {
        userId,
        userName: trimmedName,
        isHost,
      };

      saveUserSession(newSession, roomId);
      setSession(newSession);

      // Atualização otimista local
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
            isHost: prev.hostId === userId,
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

      // Persistência no Servidor
      try {
        isSyncingRef.current = true;
        const serverRoom = await joinRoomServerFn({
          data: { roomId, userId, userName: trimmedName },
        });
        if (serverRoom) {
          setRoom(serverRoom);
          saveRoom(serverRoom);
          const finalIsHost = serverRoom.hostId === userId;
          if (newSession.isHost !== finalIsHost) {
            newSession.isHost = finalIsHost;
            setSession(newSession);
            saveUserSession(newSession, roomId);
          }
        }
      } catch (err) {
        console.warn("Erro ao sincronizar entrada com o servidor:", err);
      } finally {
        isSyncingRef.current = false;
      }

      return newSession;
    },
    [roomId, room?.hostId],
  );

  // 3. Registrar / alterar voto (salva localmente e no Servidor)
  const submitVote = useCallback(
    async (mood: MoodId, reason?: string) => {
      if (!session) return;

      const userId = session.userId;
      const trimmedReason = reason?.trim() || undefined;

      // Otimização visual local imediata
      setRoom((prev) => {
        if (!prev) return prev;

        const updatedParticipants = prev.participants.map((p) => {
          if (p.id === userId) {
            return {
              ...p,
              hasVoted: true,
              mood,
              reason: trimmedReason,
              votedAt: Date.now(),
            };
          }
          return p;
        });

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

      // Persistência no Servidor
      try {
        isSyncingRef.current = true;
        const serverRoom = await submitVoteServerFn({
          data: { roomId, userId, mood, reason: trimmedReason },
        });
        if (serverRoom) {
          setRoom(serverRoom);
          saveRoom(serverRoom);
        }
      } catch (err) {
        console.warn("Erro ao sincronizar voto no servidor:", err);
      } finally {
        isSyncingRef.current = false;
      }
    },
    [session, roomId],
  );

  // 4. Revelar sentimentos (EXCLUSIVO DO HOST - validado no Servidor)
  const revealSentiments = useCallback(async () => {
    if (!session) return;

    // Atualização otimista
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

    try {
      isSyncingRef.current = true;
      const serverRoom = await revealSentimentsServerFn({
        data: { roomId, userId: session.userId },
      });
      if (serverRoom) {
        setRoom(serverRoom);
        saveRoom(serverRoom);
      }
    } catch (err) {
      console.error("Falha ao revelar sentimentos no servidor:", err);
      throw err;
    } finally {
      isSyncingRef.current = false;
    }
  }, [session, roomId]);

  // 5. Nova Rodada / Resetar (EXCLUSIVO DO HOST - validado no Servidor)
  const resetRound = useCallback(async () => {
    if (!session) return;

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

    try {
      isSyncingRef.current = true;
      const serverRoom = await resetRoundServerFn({
        data: { roomId, userId: session.userId },
      });
      if (serverRoom) {
        setRoom(serverRoom);
        saveRoom(serverRoom);
      }
    } catch (err) {
      console.error("Falha ao resetar rodada no servidor:", err);
      throw err;
    } finally {
      isSyncingRef.current = false;
    }
  }, [session, roomId]);

  // 6. Alternar modo de revelação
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

  // 7. Simular novo participante e voto para validação imediata
  const simulateNewVote = useCallback(() => {
    setRoom((prev) => {
      if (!prev) return prev;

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

  // Encontra o participante atual e se é realmente o Host
  const currentParticipant = room?.participants.find((p) => p.id === session?.userId) || null;
  const isHost = Boolean(room && session && room.hostId === session.userId);

  return {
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
  };
}
