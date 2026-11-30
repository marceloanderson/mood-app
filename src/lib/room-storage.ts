import type { Participant, RevealMode, RoomData, UserSession } from "./room-types";
import { DEFAULT_MOCK_PARTICIPANTS, generateUserId, getAvatarColor } from "./room-types";

const ROOM_STORAGE_PREFIX = "termometro_room_";
const USER_SESSION_KEY = "termometro_user_session";

export function isClientSide(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

export function getUserSession(roomId?: string): UserSession | null {
  if (!isClientSide()) return null;
  try {
    const specificKey = roomId ? `${USER_SESSION_KEY}_${roomId}` : USER_SESSION_KEY;
    const raw = localStorage.getItem(specificKey) || localStorage.getItem(USER_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as UserSession;
  } catch {
    return null;
  }
}

export function saveUserSession(session: UserSession, roomId?: string): void {
  if (!isClientSide()) return;
  try {
    const raw = JSON.stringify(session);
    localStorage.setItem(USER_SESSION_KEY, raw);
    if (roomId) {
      localStorage.setItem(`${USER_SESSION_KEY}_${roomId}`, raw);
    }
  } catch (err) {
    console.error("Erro ao salvar sessão de usuário:", err);
  }
}

export function loadRoom(roomId: string): RoomData | null {
  if (!isClientSide()) return null;
  try {
    const raw = localStorage.getItem(`${ROOM_STORAGE_PREFIX}${roomId}`);
    if (!raw) return null;
    return JSON.parse(raw) as RoomData;
  } catch {
    return null;
  }
}

export function saveRoom(room: RoomData): void {
  if (!isClientSide()) return;
  try {
    localStorage.setItem(`${ROOM_STORAGE_PREFIX}${room.id}`, JSON.stringify(room));
    broadcastRoomUpdate(room);
  } catch (err) {
    console.error("Erro ao salvar sala:", err);
  }
}

// Broadcast Channel para sincronizar abas em tempo real no mesmo navegador
let broadcastChannel: BroadcastChannel | null = null;

function getBroadcastChannel(roomId: string): BroadcastChannel | null {
  if (!isClientSide() || typeof BroadcastChannel === "undefined") return null;
  if (!broadcastChannel || broadcastChannel.name !== `termometro_ch_${roomId}`) {
    try {
      broadcastChannel = new BroadcastChannel(`termometro_ch_${roomId}`);
    } catch {
      return null;
    }
  }
  return broadcastChannel;
}

export function broadcastRoomUpdate(room: RoomData): void {
  try {
    const ch = getBroadcastChannel(room.id);
    ch?.postMessage({ type: "ROOM_UPDATED", room });
  } catch {
    // Ignore channel errors
  }
}

export function subscribeToRoomUpdates(
  roomId: string,
  onUpdate: (room: RoomData) => void,
): () => void {
  if (!isClientSide()) return () => {};

  const handleStorage = (e: StorageEvent) => {
    if (e.key === `${ROOM_STORAGE_PREFIX}${roomId}` && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue) as RoomData;
        onUpdate(parsed);
      } catch {
        // ignore
      }
    }
  };

  window.addEventListener("storage", handleStorage);

  let ch: BroadcastChannel | null = null;
  const handleMessage = (e: MessageEvent) => {
    if (e.data && e.data.type === "ROOM_UPDATED" && e.data.room?.id === roomId) {
      onUpdate(e.data.room);
    }
  };

  try {
    ch = new BroadcastChannel(`termometro_ch_${roomId}`);
    ch.addEventListener("message", handleMessage);
  } catch {
    // Fallback solely to storage event
  }

  return () => {
    window.removeEventListener("storage", handleStorage);
    if (ch) {
      ch.removeEventListener("message", handleMessage);
      ch.close();
    }
  };
}

export function createInitialRoom(
  roomId: string,
  roomName: string,
  hostName: string,
  revealMode: RevealMode = "hidden",
  customHostId?: string,
): { room: RoomData; hostUser: UserSession } {
  const hostId = customHostId || generateUserId();
  const now = Date.now();

  const hostParticipant: Participant = {
    id: hostId,
    name: hostName.trim() || "Facilitador",
    isHost: true,
    hasVoted: false,
    joinedAt: now,
    avatarBg: getAvatarColor(hostName),
  };

  // Carrega mocks iniciais para teste imediato
  const mockParticipants: Participant[] = DEFAULT_MOCK_PARTICIPANTS.map((p) => ({
    ...p,
    joinedAt: now - 1000 * 60,
    votedAt: now - 1000 * 30,
  }));

  const room: RoomData = {
    id: roomId,
    name: roomName.trim() || "Retro da Equipe",
    revealMode,
    status: revealMode === "immediate" ? "revealed" : "voting",
    hostId,
    createdAt: now,
    updatedAt: now,
    participants: [hostParticipant, ...mockParticipants],
  };

  const hostUser: UserSession = {
    userId: hostId,
    userName: hostParticipant.name,
    isHost: true,
  };

  saveRoom(room);
  saveUserSession(hostUser, roomId);

  return { room, hostUser };
}
