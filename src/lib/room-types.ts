import type { MoodId } from "./moods";

export type RevealMode = "hidden" | "immediate";
export type RoomStatus = "voting" | "revealed";

export interface Participant {
  id: string;
  name: string;
  isHost: boolean;
  hasVoted: boolean;
  mood?: MoodId;
  reason?: string;
  votedAt?: number;
  joinedAt: number;
  isSimulated?: boolean;
  avatarBg?: string;
}

export interface RoomData {
  id: string;
  name: string;
  revealMode: RevealMode;
  status: RoomStatus;
  hostId: string;
  createdAt: number;
  updatedAt: number;
  participants: Participant[];
}

export interface UserSession {
  userId: string;
  userName: string;
  isHost: boolean;
}

export const AVATAR_COLORS = [
  "bg-blue-500 text-white",
  "bg-emerald-500 text-white",
  "bg-indigo-500 text-white",
  "bg-purple-500 text-white",
  "bg-amber-500 text-white",
  "bg-rose-500 text-white",
  "bg-teal-500 text-white",
  "bg-cyan-500 text-white",
  "bg-pink-500 text-white",
] as const;

export function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index]!;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "?";
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  const first = parts[0][0] ?? "";
  const last = parts[parts.length - 1]?.[0] ?? "";
  return (first + last).toUpperCase();
}

export function generateRoomId(roomName?: string): string {
  const clean = (roomName || "sala")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 20);

  const rand = Math.random().toString(36).substring(2, 7);
  return clean ? `${clean}-${rand}` : `sala-${rand}`;
}

export function generateUserId(): string {
  return "usr_" + Math.random().toString(36).substring(2, 10);
}

export const DEFAULT_MOCK_PARTICIPANTS: Participant[] = [
  {
    id: "mock_ana",
    name: "Ana S.",
    isHost: false,
    hasVoted: true,
    mood: "motivated",
    reason: "Entregamos a feature principal antes do prazo com ótima cobertura de testes!",
    votedAt: Date.now() - 1000 * 60 * 3,
    joinedAt: Date.now() - 1000 * 60 * 10,
    isSimulated: true,
    avatarBg: "bg-blue-500 text-white",
  },
  {
    id: "mock_carlos",
    name: "Carlos M.",
    isHost: false,
    hasVoted: true,
    mood: "tired",
    reason: "Semana bem puxada com muitas reuniões e alinhamentos de arquitetura.",
    votedAt: Date.now() - 1000 * 60 * 2,
    joinedAt: Date.now() - 1000 * 60 * 9,
    isSimulated: true,
    avatarBg: "bg-amber-500 text-white",
  },
  {
    id: "mock_diana",
    name: "Diana L.",
    isHost: false,
    hasVoted: true,
    mood: "happy",
    reason: "Sensação ótima de ver o time trabalhando junto e desbloqueando pendências.",
    votedAt: Date.now() - 1000 * 60 * 1,
    joinedAt: Date.now() - 1000 * 60 * 8,
    isSimulated: true,
    avatarBg: "bg-emerald-500 text-white",
  },
];
