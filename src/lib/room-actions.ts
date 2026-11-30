import { createServerFn } from "@tanstack/react-start";
import type { MoodId } from "./moods";
import type { RevealMode } from "./room-types";

export const getRoomServerFn = createServerFn({ method: "GET" })
  .validator((d: { roomId: string }) => d)
  .handler(async ({ data }) => {
    const store = await import("./room-store.server");
    return await store.getServerRoom(data.roomId);
  });

export const createRoomServerFn = createServerFn({ method: "POST" })
  .validator(
    (d: {
      roomId: string;
      roomName: string;
      hostName: string;
      revealMode: RevealMode;
      hostId: string;
    }) => d,
  )
  .handler(async ({ data }) => {
    const store = await import("./room-store.server");
    return await store.createServerRoom(
      data.roomId,
      data.roomName,
      data.hostName,
      data.revealMode,
      data.hostId,
    );
  });

export const joinRoomServerFn = createServerFn({ method: "POST" })
  .validator((d: { roomId: string; userId: string; userName: string }) => d)
  .handler(async ({ data }) => {
    const store = await import("./room-store.server");
    return await store.joinServerRoom(data.roomId, data.userId, data.userName);
  });

export const submitVoteServerFn = createServerFn({ method: "POST" })
  .validator((d: { roomId: string; userId: string; mood: MoodId; reason?: string }) => d)
  .handler(async ({ data }) => {
    const store = await import("./room-store.server");
    return await store.submitServerVote(data.roomId, data.userId, data.mood, data.reason);
  });

export const revealSentimentsServerFn = createServerFn({ method: "POST" })
  .validator((d: { roomId: string; userId: string }) => d)
  .handler(async ({ data }) => {
    const store = await import("./room-store.server");
    return await store.revealServerSentiments(data.roomId, data.userId);
  });

export const resetRoundServerFn = createServerFn({ method: "POST" })
  .validator((d: { roomId: string; userId: string }) => d)
  .handler(async ({ data }) => {
    const store = await import("./room-store.server");
    return await store.resetServerRound(data.roomId, data.userId);
  });
