import { describe, expect, it } from "vitest";
import {
  createServerRoom,
  getServerRoom,
  joinServerRoom,
  resetServerRound,
  revealServerSentiments,
  submitServerVote,
} from "@/lib/room-store.server";

describe("Server Room Store & Authority", () => {
  it("creates a room on the server and assigns host authority", async () => {
    const roomId = "test-server-room-1";
    const hostId = "host-user-123";

    const room = await createServerRoom(
      roomId,
      "Planejamento Sprint 10",
      "Carlos Facilitador",
      "hidden",
      hostId,
    );

    expect(room.id).toBe(roomId);
    expect(room.hostId).toBe(hostId);
    expect(room.status).toBe("voting");
    expect(room.participants).toHaveLength(1); // Somente o host real, sem mocks

    const fetched = await getServerRoom(roomId);
    expect(fetched).not.toBeNull();
    expect(fetched?.hostId).toBe(hostId);
    expect(fetched?.participants[0]?.isHost).toBe(true);
  });

  it("adds participants with isHost = false when their userId is not the hostId", async () => {
    const roomId = "test-server-room-2";
    const hostId = "host-user-2";
    await createServerRoom(roomId, "Sala 2", "Ana Host", "hidden", hostId);

    const participantId = "member-user-99";
    const updatedRoom = await joinServerRoom(roomId, participantId, "Bruno Membro");

    const member = updatedRoom.participants.find((p) => p.id === participantId);
    expect(member).toBeDefined();
    expect(member?.name).toBe("Bruno Membro");
    expect(member?.isHost).toBe(false);
  });

  it("submits a vote for a participant", async () => {
    const roomId = "test-server-room-3";
    const hostId = "host-user-3";
    await createServerRoom(roomId, "Sala 3", "Host 3", "hidden", hostId);

    const participantId = "participant-3";
    await joinServerRoom(roomId, participantId, "Diana");

    const roomAfterVote = await submitServerVote(
      roomId,
      participantId,
      "motivated",
      "Sprint super produtiva!",
    );

    const participant = roomAfterVote.participants.find((p) => p.id === participantId);
    expect(participant?.hasVoted).toBe(true);
    expect(participant?.mood).toBe("motivated");
    expect(participant?.reason).toBe("Sprint super produtiva!");
  });

  it("blocks non-hosts from revealing sentiments and permits host", async () => {
    const roomId = "test-server-room-4";
    const hostId = "host-user-4";
    await createServerRoom(roomId, "Sala 4", "Host 4", "hidden", hostId);

    const participantId = "participant-4";
    await joinServerRoom(roomId, participantId, "Lucas");

    // Tentativa do participante não-host deve FALHAR
    await expect(revealServerSentiments(roomId, participantId)).rejects.toThrow(
      /Apenas o Facilitador \(Host\) tem permissão para revelar/,
    );

    // Revelação pelo Host deve ter SUCESSO
    const revealedRoom = await revealServerSentiments(roomId, hostId);
    expect(revealedRoom.status).toBe("revealed");
  });

  it("blocks non-hosts from resetting the round and permits host", async () => {
    const roomId = "test-server-room-5";
    const hostId = "host-user-5";
    await createServerRoom(roomId, "Sala 5", "Host 5", "hidden", hostId);

    const participantId = "participant-5";
    await joinServerRoom(roomId, participantId, "Mariana");
    await submitServerVote(roomId, participantId, "happy");

    // Tentativa do participante não-host deve FALHAR
    await expect(resetServerRound(roomId, participantId)).rejects.toThrow(
      /Apenas o Facilitador \(Host\) tem permissão para reiniciar/,
    );

    // Reset pelo Host deve ter SUCESSO
    const resetRoom = await resetServerRound(roomId, hostId);
    expect(resetRoom.status).toBe("voting");
    const participant = resetRoom.participants.find((p) => p.id === participantId);
    expect(participant?.hasVoted).toBe(false);
  });
});
