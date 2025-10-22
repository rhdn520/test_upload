import { AlertCircle, Check, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface AISuggestionPanelProps {
  originalText: string;
  suggestedText: string;
  isLoading?: boolean;
  onAccept: () => void;
  onDecline: () => void;
}

export function AISuggestionPanel({
  originalText,
  suggestedText,
  isLoading,
  onAccept,
  onDecline,
}: AISuggestionPanelProps) {
  if (isLoading) {
    return (
      <Alert className="border-l-4 border-l-primary bg-primary/5">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <AlertTitle className="text-sm font-semibold">AI 분석 중...</AlertTitle>
        <AlertDescription className="text-sm text-muted-foreground">
          텍스트를 분석하고 중립적인 표현으로 재구성하고 있습니다.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert className="border-l-4 border-l-chart-3 bg-chart-3/10 rounded-r-lg">
      <AlertCircle className="h-4 w-4 text-chart-3" />
      <AlertTitle className="text-sm font-semibold">AI 중립화 제안</AlertTitle>
      <AlertDescription className="space-y-4 mt-3">
        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground">원본 텍스트</div>
          <p className="text-sm text-muted-foreground line-through bg-muted/50 p-3 rounded-md">
            {originalText}
          </p>
        </div>

        <div className="space-y-2">
          <div className="text-xs font-medium text-foreground">제안된 텍스트</div>
          <p className="text-sm text-foreground bg-background border border-border p-3 rounded-md">
            {suggestedText}
          </p>
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            onClick={onAccept}
            className="flex-1"
            data-testid="button-accept-suggestion"
          >
            <Check className="mr-2 h-4 w-4" />
            적용하기
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={onDecline}
            className="flex-1"
            data-testid="button-decline-suggestion"
          >
            <X className="mr-2 h-4 w-4" />
            무시하기
          </Button>
        </div>
      </AlertDescription>
    </Alert>
  );
}
