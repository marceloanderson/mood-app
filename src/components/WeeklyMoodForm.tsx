import { useState, type FormEvent } from "react";
import { EyeOff, Send } from "lucide-react";

import { MoodButton } from "@/components/MoodButton";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { MOOD_OPTIONS, type MoodId } from "@/lib/moods";

interface WeeklyMoodFormProps {
  onSubmit: (payload: { mood: MoodId; comment: string; anonymous: boolean }) => void;
}

const MAX_COMMENT_LENGTH = 500;

export function WeeklyMoodForm({ onSubmit }: WeeklyMoodFormProps) {
  const [selectedMood, setSelectedMood] = useState<MoodId | null>(null);
  const [comment, setComment] = useState("");
  const [anonymous, setAnonymous] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedMood) return;

    onSubmit({
      mood: selectedMood,
      comment: comment.slice(0, MAX_COMMENT_LENGTH),
      anonymous,
    });

    setSelectedMood(null);
    setComment("");
    setAnonymous(false);
  }

  return (
    <form onSubmit={handleSubmit} className="surface-card rounded-3xl p-6 sm:p-8">
      <div className="mb-6 text-center sm:mb-7">
        <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Como foi sua semana?
        </h2>
        <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">
          Seu feedback ajuda a melhorar o clima da equipe.
        </p>
      </div>

      <div
        role="group"
        aria-label="Seleção de humor da semana"
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
      >
        {MOOD_OPTIONS.map((option) => (
          <MoodButton
            key={option.id}
            option={option}
            selected={selectedMood === option.id}
            onSelect={setSelectedMood}
          />
        ))}
      </div>

      {selectedMood && (
        <div className="mt-6 space-y-4 border-t border-border/80 pt-6 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="space-y-2">
            <label htmlFor="mood-comment" className="block text-sm font-medium text-foreground">
              Quer desabafar ou compartilhar algum detalhe? (Opcional)
            </label>
            <Textarea
              id="mood-comment"
              value={comment}
              onChange={(event) => setComment(event.target.value)}
              maxLength={MAX_COMMENT_LENGTH}
              rows={3}
              placeholder="Conte o que marcou sua semana, conquistas ou pontos de atenção..."
              className="resize-none rounded-2xl border-input bg-background/60 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/80 focus-visible:bg-card"
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl bg-secondary/70 px-4 py-3">
            <label
              htmlFor="mood-anonymous"
              className="flex cursor-pointer items-center gap-2.5 text-sm font-medium text-foreground select-none"
            >
              <EyeOff className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
              Enviar de forma anônima
            </label>
            <Switch
              id="mood-anonymous"
              checked={anonymous}
              onCheckedChange={setAnonymous}
              aria-label="Enviar de forma anônima"
            />
          </div>
        </div>
      )}

      <div className="mt-6">
        <Button
          type="submit"
          disabled={!selectedMood}
          className="h-12 w-full rounded-2xl text-sm font-semibold shadow-sm transition-all sm:text-base"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          Registrar Sentimento
        </Button>
      </div>
    </form>
  );
}
