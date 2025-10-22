import { ArrowLeft, Calendar, User, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CommentList } from "@/components/comments/CommentList";
import { CausalLinkPanel } from "@/components/records/CausalLinkPanel";
import { Link } from "wouter";
import type { Record as RecordType, User as UserType, Comment } from "@shared/schema";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface RecordDetailPageProps {
  record: RecordType & {
    author: UserType;
    linkedRecord?: RecordType & { author: UserType };
  };
  comments: (Comment & { author: UserType })[];
  onAddComment: (content: string) => Promise<void>;
  isLoading?: boolean;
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

export default function RecordDetailPage({
  record,
  comments,
  onAddComment,
  isLoading,
}: RecordDetailPageProps) {
  const emotions = (record.emotionCards as string[]) || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/records">
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">기록 상세</h1>
        </div>
      </div>

      {record.linkedRecord && (
        <CausalLinkPanel linkedRecord={record.linkedRecord} />
      )}

      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback>
                  {record.author.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-base font-semibold" data-testid="text-author-name">
                  {record.author.name}
                </span>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  <time dateTime={record.createdAt.toString()}>
                    {format(new Date(record.createdAt), "yyyy년 M월 d일 HH:mm", { locale: ko })}
                  </time>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {record.linkedRecordId && (
                <Badge variant="secondary" className="gap-1">
                  <Link2 className="h-3 w-3" />
                  연결됨
                </Badge>
              )}
              <Badge className={`${timeFlagColors[record.timeFlag]}`}>
                {timeFlagLabels[record.timeFlag]}
              </Badge>
              {record.aiSuggestionApplied && (
                <Badge variant="outline">
                  AI 중립화
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="prose prose-sm max-w-none">
            <p className="text-base text-foreground leading-relaxed whitespace-pre-wrap" data-testid="text-content">
              {record.content}
            </p>
          </div>

          {record.contentOriginal && record.aiSuggestionApplied && (
            <div className="border-t pt-4 space-y-2">
              <p className="text-xs font-medium text-muted-foreground">원본 텍스트 (AI 중립화 전)</p>
              <p className="text-sm text-muted-foreground italic bg-muted/50 p-3 rounded-md">
                {record.contentOriginal}
              </p>
            </div>
          )}

          {emotions.length > 0 && (
            <div className="border-t pt-4 space-y-2">
              <p className="text-xs font-medium text-foreground">감정 카드</p>
              <div className="flex flex-wrap gap-2">
                {emotions.map((emotion) => (
                  <Badge key={emotion} variant="secondary" className="text-sm">
                    {emotionLabels[emotion as keyof typeof emotionLabels] || emotion}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <CommentList comments={comments} onAddComment={onAddComment} isLoading={isLoading} />
    </div>
  );
}
