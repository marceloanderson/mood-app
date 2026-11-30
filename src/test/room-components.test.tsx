import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ParticipantCard } from "@/components/room/ParticipantCard";
import { TeamThermometerBar } from "@/components/room/TeamThermometerBar";
import type { Participant } from "@/lib/room-types";

describe("ParticipantCard Component", () => {
  it("renders Estado 1 (Aguardando Voto) with Escolhendo status", () => {
    const participant: Participant = {
      id: "p1",
      name: "Mariana Silva",
      isHost: false,
      hasVoted: false,
      joinedAt: Date.now(),
    };

    render(
      <ParticipantCard
        participant={participant}
        roomStatus="voting"
        revealMode="hidden"
        isCurrentUser={false}
      />,
    );

    expect(screen.getByText("Mariana Silva")).toBeInTheDocument();
    expect(screen.getByText(/Escolhendo/i)).toBeInTheDocument();
  });

  it("renders Estado 2 (Voto Registrado no Modo Oculto) with Pronto indicator without revealing emoji", () => {
    const participant: Participant = {
      id: "p2",
      name: "Carlos Mendes",
      isHost: false,
      hasVoted: true,
      mood: "motivated",
      reason: "Sprint produtiva!",
      joinedAt: Date.now(),
    };

    render(
      <ParticipantCard
        participant={participant}
        roomStatus="voting"
        revealMode="hidden"
        isCurrentUser={false}
      />,
    );

    expect(screen.getByText("Carlos Mendes")).toBeInTheDocument();
    expect(screen.getByText(/Pronto/i)).toBeInTheDocument();
    expect(screen.getByText(/Poker Card/i)).toBeInTheDocument();
    // Não deve exibir o emoji nem o motivo ainda
    expect(screen.queryByText("🚀")).not.toBeInTheDocument();
    expect(screen.queryByText(/"Sprint produtiva!"/i)).not.toBeInTheDocument();
  });

  it("renders Estado 3 (Revelado) with emoji, label and reason preview", () => {
    const participant: Participant = {
      id: "p3",
      name: "Diana Lima",
      isHost: false,
      hasVoted: true,
      mood: "happy",
      reason: "Conseguimos alinhar tudo com o cliente!",
      joinedAt: Date.now(),
    };

    render(
      <ParticipantCard
        participant={participant}
        roomStatus="revealed"
        revealMode="hidden"
        isCurrentUser={false}
      />,
    );

    expect(screen.getByText("Diana Lima")).toBeInTheDocument();
    expect(screen.getByText("😁")).toBeInTheDocument();
    expect(screen.getByText("Feliz")).toBeInTheDocument();
    expect(screen.getByText(/"Conseguimos alinhar tudo com o cliente!"/i)).toBeInTheDocument();
  });
});

describe("TeamThermometerBar Component", () => {
  it("calculates and displays percentages accurately for voted participants", () => {
    const participants: Participant[] = [
      {
        id: "1",
        name: "Ana",
        isHost: true,
        hasVoted: true,
        mood: "motivated",
        joinedAt: Date.now(),
      },
      {
        id: "2",
        name: "Bruno",
        isHost: false,
        hasVoted: true,
        mood: "motivated",
        joinedAt: Date.now(),
      },
      {
        id: "3",
        name: "Carla",
        isHost: false,
        hasVoted: true,
        mood: "tired",
        joinedAt: Date.now(),
      },
      {
        id: "4",
        name: "Daniel",
        isHost: false,
        hasVoted: true,
        mood: "happy",
        joinedAt: Date.now(),
      },
    ];

    render(<TeamThermometerBar participants={participants} />);

    expect(screen.getByText(/Termômetro da Equipe/i)).toBeInTheDocument();
    expect(screen.getByText(/4 votos contabilizados/i)).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument(); // 2 / 4 = 50% Motivado
    expect(screen.getByText("Motivado")).toBeInTheDocument();
    expect(screen.getByText("Cansado")).toBeInTheDocument();
    expect(screen.getByText("Feliz")).toBeInTheDocument();
  });

  it("renders nothing when no participants have voted yet", () => {
    const participants: Participant[] = [
      {
        id: "1",
        name: "Ana",
        isHost: true,
        hasVoted: false,
        joinedAt: Date.now(),
      },
    ];

    const { container } = render(<TeamThermometerBar participants={participants} />);
    expect(container).toBeEmptyDOMElement();
  });
});
