import { Smile, Frown, Meh, Angry, Zap, Moon, Heart, CloudRain } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EmotionType } from "@shared/schema";

interface EmotionCardProps {
  emotion: EmotionType;
  selected: boolean;
  onToggle: () => void;
}

const emotionConfig: Record<EmotionType, { label: string; icon: React.ElementType; color: string }> = {
  happy: { label: "기뻐요", icon: Smile, color: "text-chart-2" },
  confused: { label: "혼란스러워요", icon: Meh, color: "text-chart-3" },
  sad: { label: "슬퍼요", icon: Frown, color: "text-chart-1" },
  angry: { label: "화나요", icon: Angry, color: "text-destructive" },
  excited: { label: "신나요", icon: Zap, color: "text-chart-3" },
  tired: { label: "피곤해요", icon: Moon, color: "text-muted-foreground" },
  anxious: { label: "불안해요", icon: CloudRain, color: "text-chart-4" },
  calm: { label: "차분해요", icon: Heart, color: "text-chart-2" },
};

function EmotionCard({ emotion, selected, onToggle }: EmotionCardProps) {
  const config = emotionConfig[emotion];
  const Icon = config.icon;

  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "flex flex-col items-center justify-center gap-2 rounded-lg border-2 p-4 transition-all hover-elevate active-elevate-2",
        selected
          ? "border-primary bg-primary/10 scale-105"
          : "border-border bg-card"
      )}
      data-testid={`emotion-${emotion}`}
    >
      <Icon className={cn("h-8 w-8", selected ? "text-primary" : config.color)} />
      <span className={cn("text-sm font-medium", selected ? "text-primary" : "text-foreground")}>
        {config.label}
      </span>
    </button>
  );
}

interface EmotionSelectorProps {
  value: EmotionType[];
  onChange: (emotions: EmotionType[]) => void;
  disabled?: boolean;
}

export function EmotionSelector({ value, onChange, disabled }: EmotionSelectorProps) {
  const toggleEmotion = (emotion: EmotionType) => {
    if (disabled) return;

    if (value.includes(emotion)) {
      onChange(value.filter((e) => e !== emotion));
    } else {
      onChange([...value, emotion]);
    }
  };

  const emotions: EmotionType[] = ["happy", "confused", "sad", "angry", "excited", "tired", "anxious", "calm"];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-foreground">
          오늘의 감정 <span className="text-muted-foreground text-xs">(선택사항)</span>
        </label>
        {value.length > 0 && (
          <span className="text-xs text-muted-foreground">
            {value.length}개 선택됨
          </span>
        )}
      </div>
      <div className="grid grid-cols-4 gap-3 md:grid-cols-8">
        {emotions.map((emotion) => (
          <EmotionCard
            key={emotion}
            emotion={emotion}
            selected={value.includes(emotion)}
            onToggle={() => toggleEmotion(emotion)}
          />
        ))}
      </div>
    </div>
  );
}
