import { RecordCard } from "./RecordCard";
import type { Record as RecordType, User } from "@shared/schema";
import { Loader2, FileText } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface RecordTimelineProps {
  records: (RecordType & { author: User; _count?: { comments: number } })[];
  isLoading?: boolean;
  emptyMessage?: string;
}

export function RecordTimeline({
  records,
  isLoading,
  emptyMessage = "아직 기록이 없습니다",
}: RecordTimelineProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (records.length === 0) {
    return (
      <Card className="border-2 border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-4">
          <FileText className="h-12 w-12 text-muted-foreground opacity-50" />
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">{emptyMessage}</p>
            <p className="text-xs text-muted-foreground">
              첫 번째 기록을 작성하여 성장의 여정을 시작하세요
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4" data-testid="timeline-records">
      {records.map((record) => (
        <RecordCard key={record.id} record={record} />
      ))}
    </div>
  );
}
