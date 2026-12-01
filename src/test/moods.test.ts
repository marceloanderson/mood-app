import { describe, expect, it } from "vitest";

import {
  ANONYMOUS_LABEL,
  DEFAULT_USER_LABEL,
  SSR_REFERENCE_TIME,
  computeMoodStats,
  createInitialMoodEntries,
  createMoodEntry,
  formatRelativeTime,
  participantsToMoodEntries,
} from "@/lib/moods";

describe("Termômetro de Sentimentos — mood calculations", () => {
  it("starts with empty entries by default so mock data does not appear without user registration", () => {
    const initial = createInitialMoodEntries(SSR_REFERENCE_TIME);
    expect(initial).toHaveLength(0);

    const stats = computeMoodStats(initial);
    expect(stats.every((s) => s.count === 0 && s.percentage === 0)).toBe(true);
  });

  it("calculates mood distribution accurately when entries are registered", () => {
    const registered = [
      createMoodEntry({
        mood: "motivated",
        comment: "Ótima semana",
        anonymous: false,
        now: SSR_REFERENCE_TIME,
      }),
      createMoodEntry({
        mood: "motivated",
        comment: "Deploy redondo",
        anonymous: false,
        now: SSR_REFERENCE_TIME,
      }),
      createMoodEntry({
        mood: "happy",
        comment: "Time alinhado",
        anonymous: false,
        now: SSR_REFERENCE_TIME,
      }),
      createMoodEntry({
        mood: "tired",
        comment: "Cansaço",
        anonymous: true,
        now: SSR_REFERENCE_TIME,
      }),
      createMoodEntry({
        mood: "stressed",
        comment: "Bug em prod",
        anonymous: true,
        now: SSR_REFERENCE_TIME,
      }),
    ];

    const stats = computeMoodStats(registered);
    const byId = Object.fromEntries(stats.map((s) => [s.option.id, s]));

    expect(byId["motivated"]?.percentage).toBe(40);
    expect(byId["happy"]?.percentage).toBe(20);
    expect(byId["tired"]?.percentage).toBe(20);
    expect(byId["stressed"]?.percentage).toBe(20);
    expect(byId["neutral"]?.percentage).toBe(0);
    expect(byId["sad"]?.percentage).toBe(0);
  });

  it("creates an anonymous entry labeled Membro Anônimo and trims whitespace", () => {
    const entry = createMoodEntry({
      mood: "stressed",
      comment: "  Sprint bem intensa  ",
      anonymous: true,
      now: SSR_REFERENCE_TIME,
    });

    expect(entry.author).toBe(ANONYMOUS_LABEL);
    expect(entry.anonymous).toBe(true);
    expect(entry.comment).toBe("Sprint bem intensa");
  });

  it("omits comment when input is blank and labels identified entries", () => {
    const entry = createMoodEntry({
      mood: "happy",
      comment: "   ",
      anonymous: false,
      now: SSR_REFERENCE_TIME,
    });

    expect(entry.author).toBe(DEFAULT_USER_LABEL);
    expect(entry.comment).toBeUndefined();
  });

  it("formats Portuguese relative dates accurately", () => {
    const base = SSR_REFERENCE_TIME;
    expect(formatRelativeTime(base - 20_000, base)).toBe("agora mesmo");
    expect(formatRelativeTime(base - 2 * 60 * 60_000, base)).toBe("há 2 horas");
    expect(formatRelativeTime(base - 25 * 60 * 60_000, base)).toBe("há 1 dia");
  });

  it("converts room participants to mood entries for Visão da Equipe and Mural", () => {
    const participants = [
      {
        id: "p1",
        name: "Ana Silva",
        hasVoted: true,
        mood: "motivated" as const,
        reason: "Adorei a entrega!",
        votedAt: SSR_REFERENCE_TIME,
      },
      {
        id: "p2",
        name: "Lucas Pereira",
        hasVoted: false,
      },
    ];

    const entries = participantsToMoodEntries(participants, SSR_REFERENCE_TIME);
    expect(entries).toHaveLength(1);
    expect(entries[0]?.author).toBe("Ana Silva");
    expect(entries[0]?.mood).toBe("motivated");
    expect(entries[0]?.comment).toBe("Adorei a entrega!");
  });
});
