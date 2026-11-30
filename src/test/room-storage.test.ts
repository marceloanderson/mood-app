import { beforeEach, describe, expect, it } from "vitest";
import {
  createInitialRoom,
  getUserSession,
  loadRoom,
  saveRoom,
  saveUserSession,
} from "@/lib/room-storage";
import { generateRoomId, generateUserId, getAvatarColor, getInitials } from "@/lib/room-types";

describe("Room Storage & Helpers", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("extracts initials correctly from various name formats", () => {
    expect(getInitials("Mariana Silva")).toBe("MS");
    expect(getInitials("Carlos Eduardo Mendes")).toBe("CM");
    expect(getInitials("Ana")).toBe("AN");
    expect(getInitials("")).toBe("?");
  });

  it("generates clean room IDs with random suffix", () => {
    const id1 = generateRoomId("Retro Sprint 42");
    expect(id1).toMatch(/^retro-sprint-42-[a-z0-9]{5}$/);

    const idDefault = generateRoomId("");
    expect(idDefault).toMatch(/^sala-[a-z0-9]{5}$/);
  });

  it("generates user IDs with usr_ prefix", () => {
    const userId = generateUserId();
    expect(userId).toMatch(/^usr_[a-z0-9]+$/);
  });

  it("returns avatar color consistently", () => {
    const color1 = getAvatarColor("Mariana");
    const color2 = getAvatarColor("Mariana");
    expect(color1).toBe(color2);
    expect(color1).toContain("bg-");
  });

  it("creates an initial room with host and 3 simulated participants", () => {
    const { room, hostUser } = createInitialRoom(
      "test-room-123",
      "Planejamento Q4",
      "Mariana Facilitadora",
      "hidden",
    );

    expect(room.id).toBe("test-room-123");
    expect(room.name).toBe("Planejamento Q4");
    expect(room.revealMode).toBe("hidden");
    expect(room.status).toBe("voting");
    expect(room.participants).toHaveLength(4); // 1 host + 3 mocks

    const hostParticipant = room.participants[0];
    expect(hostParticipant?.name).toBe("Mariana Facilitadora");
    expect(hostParticipant?.isHost).toBe(true);
    expect(hostParticipant?.hasVoted).toBe(false);

    // Mocks devem estar com votos registrados para teste imediato
    const mock1 = room.participants[1];
    expect(mock1?.hasVoted).toBe(true);
    expect(mock1?.mood).toBeDefined();

    expect(hostUser.userName).toBe("Mariana Facilitadora");
    expect(hostUser.isHost).toBe(true);

    // Deve estar salvo no localStorage
    const loaded = loadRoom("test-room-123");
    expect(loaded).toEqual(room);

    const session = getUserSession("test-room-123");
    expect(session).toEqual(hostUser);
  });

  it("creates room with revealed status if mode is immediate", () => {
    const { room } = createInitialRoom("immediate-room", "Daily Aberta", "Carlos", "immediate");
    expect(room.revealMode).toBe("immediate");
    expect(room.status).toBe("revealed");
  });

  it("updates and saves room data successfully", () => {
    const { room } = createInitialRoom("room-update", "Sprint 1", "Host 1");
    const updated = {
      ...room,
      name: "Sprint 1 - Renomeada",
      status: "revealed" as const,
    };
    saveRoom(updated);

    const loaded = loadRoom("room-update");
    expect(loaded?.name).toBe("Sprint 1 - Renomeada");
    expect(loaded?.status).toBe("revealed");
  });
});
