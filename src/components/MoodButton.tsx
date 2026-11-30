import type { MoodOption } from "@/lib/moods";
import { cn } from "@/lib/utils";

interface MoodButtonProps {
  option: MoodOption;
  selected: boolean;
  onSelect: (id: MoodOption["id"]) => void;
}

export function MoodButton({ option, selected, onSelect }: MoodButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(option.id)}
      className={cn(
        "group flex cursor-pointer flex-col items-center justify-center gap-2.5 rounded-2xl border-2 px-4 py-5 text-center transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
        selected
          ? cn(option.activeClass, "scale-[1.03] shadow-sm")
          : "border-border bg-card text-foreground hover:border-foreground/20 hover:bg-secondary/60",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "text-4xl leading-none transition-transform duration-200 sm:text-[2.75rem]",
          selected ? "scale-110" : "group-hover:scale-105",
        )}
      >
        {option.emoji}
      </span>
      <span className="text-sm font-semibold tracking-tight sm:text-[0.95rem]">{option.label}</span>
    </button>
  );
}
