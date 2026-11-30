import type { MoodId } from "./moods";
import type { Participant, RevealMode, RoomData } from "./room-types";
import { DEFAULT_MOCK_PARTICIPANTS, getAvatarColor } from "./room-types";

// In-memory fallback para ambiente de desenvolvimento e instâncias serverless
const globalStore = globalThis as unknown as {
  __SERVER_ROOMS__?: Map<string, RoomData>;
};

if (!globalStore.__SERVER_ROOMS__) {
  globalStore.__SERVER_ROOMS__ = new Map<string, RoomData>();
}

const memoryRooms = globalStore.__SERVER_ROOMS__;

// Helpers para integração nativa com Vercel KV / Upstash Redis via REST API
function getKvConfig() {
  const url =
    process.env["KV_REST_API_URL"] ||
    process.env["UPSTASH_REDIS_REST_URL"] ||
    process.env["VERCEL_KV_REST_API_URL"];

  const token =
    process.env["KV_REST_API_TOKEN"] ||
    process.env["UPSTASH_REDIS_REST_TOKEN"] ||
    process.env["VERCEL_KV_REST_API_TOKEN"];

  if (url && token) {
    return { url: url.replace(/\/$/, ""), token };
  }
  return null;
}

export async function getServerRoom(roomId: string): Promise<RoomData | null> {
  const kv = getKvConfig();
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/get/termometro_room:${roomId}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: unknown };
        if (json.result) {
          const room =
            typeof json.result === "string"
              ? (JSON.parse(json.result) as RoomData)
              : (json.result as RoomData);
          memoryRooms.set(roomId, room);
          return room;
        }
      }
    } catch (err) {
      console.warn("Erro ao buscar sala no Vercel KV, usando fallback de memória:", err);
    }
  }

  return memoryRooms.get(roomId) ?? null;
}

export async function saveServerRoom(room: RoomData): Promise<void> {
  const updatedRoom: RoomData = {
    ...room,
    updatedAt: Date.now(),
  };

  memoryRooms.set(updatedRoom.id, updatedRoom);

  const kv = getKvConfig();
  if (kv) {
    try {
      await fetch(`${kv.url}/set/termometro_room:${updatedRoom.id}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${kv.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(JSON.stringify(updatedRoom)),
      });
    } catch (err) {
      console.warn("Erro ao salvar sala no Vercel KV:", err);
    }
  }
}

export async function createServerRoom(
  roomId: string,
  roomName: string,
  hostName: string,
  revealMode: RevealMode,
  hostId: string,
): Promise<RoomData> {
  const now = Date.now();

  const hostParticipant: Participant = {
    id: hostId,
    name: hostName.trim() || "Facilitador",
    isHost: true,
    hasVoted: false,
    joinedAt: now,
    avatarBg: getAvatarColor(hostName),
  };

  const initialMocks: Participant[] = DEFAULT_MOCK_PARTICIPANTS.map((p) => ({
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
    participants: [hostParticipant, ...initialMocks],
  };

  await saveServerRoom(room);
  return room;
}

export async function joinServerRoom(
  roomId: string,
  userId: string,
  userName: string,
): Promise<RoomData> {
  const room = await getServerRoom(roomId);
  const now = Date.now();

  if (!room) {
    const formattedName = roomId
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

    return await createServerRoom(roomId, formattedName, userName, "hidden", userId);
  }

  const isHost = room.hostId === userId;
  const existingIndex = room.participants.findIndex((p) => p.id === userId);
  const updatedParticipants = [...room.participants];

  if (existingIndex >= 0) {
    const existing = updatedParticipants[existingIndex]!;
    updatedParticipants[existingIndex] = {
      ...existing,
      name: userName.trim() || existing.name,
      isHost,
    };
  } else {
    const newParticipant: Participant = {
      id: userId,
      name: userName.trim() || "Participante",
      isHost,
      hasVoted: false,
      joinedAt: now,
      avatarBg: getAvatarColor(userName),
    };
    updatedParticipants.push(newParticipant);
  }

  const nextRoom: RoomData = {
    ...room,
    participants: updatedParticipants,
    updatedAt: now,
  };

  await saveServerRoom(nextRoom);
  return nextRoom;
}

export async function submitServerVote(
  roomId: string,
  userId: string,
  mood: MoodId,
  reason?: string,
): Promise<RoomData> {
  const room = await getServerRoom(roomId);
  if (!room) {
    throw new Error("Sala não encontrada no servidor.");
  }

  const now = Date.now();
  const updatedParticipants = room.participants.map((p) => {
    if (p.id === userId) {
      return {
        ...p,
        hasVoted: true,
        mood,
        reason: reason?.trim() || undefined,
        votedAt: now,
      };
    }
    return p;
  });

  const status = room.revealMode === "immediate" ? "revealed" : room.status;

  const nextRoom: RoomData = {
    ...room,
    status,
    participants: updatedParticipants,
    updatedAt: now,
  };

  await saveServerRoom(nextRoom);
  return nextRoom;
}

export async function revealServerSentiments(roomId: string, userId: string): Promise<RoomData> {
  const room = await getServerRoom(roomId);
  if (!room) {
    throw new Error("Sala não encontrada no servidor.");
  }

  // VALIDAÇÃO ESTRITA: Apenas o Facilitador (Host) pode revelar os sentimentos!
  if (room.hostId !== userId) {
    throw new Error("Apenas o Facilitador (Host) tem permissão para revelar os sentimentos.");
  }

  const nextRoom: RoomData = {
    ...room,
    status: "revealed",
    updatedAt: Date.now(),
  };

  await saveServerRoom(nextRoom);
  return nextRoom;
}

export async function resetServerRound(roomId: string, userId: string): Promise<RoomData> {
  const room = await getServerRoom(roomId);
  if (!room) {
    throw new Error("Sala não encontrada no servidor.");
  }

  // VALIDAÇÃO ESTRITA: Apenas o Facilitador (Host) pode reiniciar a rodada!
  if (room.hostId !== userId) {
    throw new Error("Apenas o Facilitador (Host) tem permissão para reiniciar a rodada.");
  }

  const now = Date.now();
  const nextRoom: RoomData = {
    ...room,
    status: "voting",
    participants: room.participants.map((p) => ({
      ...p,
      hasVoted: false,
      mood: undefined,
      reason: undefined,
      votedAt: undefined,
    })),
    updatedAt: now,
  };

  await saveServerRoom(nextRoom);
  return nextRoom;
}
