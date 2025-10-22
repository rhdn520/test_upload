import { Calendar, User, MessageSquare, Link2 } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { Record as RecordType, User as UserType } from "@shared/schema";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { Link } from "wouter";

interface RecordCardProps {
  record: RecordType & { author: UserType; _count?: { comments: number } };
  showLink?: boolean;
}

const timeFlagLabels: Record<string, string> = {
  before_school: "등교 전",
  at_school: "등교 중",
  after_school: "하교 후",
};

const timeFlagColors: Record<string, string> = {
  before_school: "bg-chart-1 text-white",
  at_school: "bg-chart-2 text-white",
  after_school: "bg-chart-3 text-white",
};

const emotionLabels: Record<string, string> = {
  happy: "기뻐요",
  confused: "혼란스러워요",
  sad: "슬퍼요",
  angry: "화나요",
  excited: "신나요",
  tired: "피곤해요",
  anxious: "불안해요",
  calm: "차분해요",
};

export function RecordCard({ record, showLink = true }: RecordCardProps) {
  const emotions = (record.emotionCards as string[]) || [];
  const commentCount = record._count?.comments ?? 0;

  return (
    <Card className="shadow-sm hover-elevate transition-all" data-testid={`card-record-${record.id}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">
                {record.author.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="text-sm font-medium" data-testid="text-author-name">
                {record.author.name}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <time dateTime={record.createdAt.toString()}>
                  {format(new Date(record.createdAt), "M월 d일 HH:mm", { locale: ko })}
                </time>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {record.linkedRecordId && (
              <Badge variant="secondary" className="text-xs gap-1">
                <Link2 className="h-3 w-3" />
                연결됨
              </Badge>
            )}
            <Badge className={`${timeFlagColors[record.timeFlag]} text-xs`}>
              {timeFlagLabels[record.timeFlag]}
            </Badge>
            {record.aiSuggestionApplied && (
              <Badge variant="outline" className="text-xs">
                AI 중립화
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-3">
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap" data-testid="text-content">
          {record.content}
        </p>

        {emotions.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {emotions.map((emotion) => (
              <Badge key={emotion} variant="secondary" className="text-xs">
                {emotionLabels[emotion as keyof typeof emotionLabels] || emotion}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>

      {showLink && (
        <CardFooter className="pt-3 border-t">
          <div className="flex items-center justify-between w-full gap-3">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MessageSquare className="h-3.5 w-3.5" />
              <span data-testid="text-comment-count">댓글 {commentCount}개</span>
            </div>

            <Link href={`/records/${record.id}`}>
              <Button variant="ghost" size="sm" data-testid="button-view-detail">
                자세히 보기
              </Button>
            </Link>
          </div>
        </CardFooter>
      )}
    </Card>
  );
}
