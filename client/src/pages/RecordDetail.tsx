import { ArrowLeft, Calendar, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CommentList } from "@/components/comments/CommentList";
import { CausalLinkPanel } from "@/components/records/CausalLinkPanel";
import { Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Record as RecordType, Comment } from "@shared/schema";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface RecordDetailPageProps {
  recordId: string;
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

export default function RecordDetailPage({ recordId }: RecordDetailPageProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: record, isLoading: recordLoading } = useQuery<RecordType>({
    queryKey: ["/api/records", recordId],
  });

  const { data: comments = [], isLoading: commentsLoading } = useQuery<Comment[]>({
    queryKey: ["/api/comments", recordId],
  });

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await apiRequest("POST", "/api/comments", {
        recordId,
        content,
      });
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/comments", recordId] });
      toast({
        title: "성공",
        description: "댓글이 추가되었습니다",
      });
    },
    onError: (error: any) => {
      toast({
        title: "오류",
        description: error.message || "댓글 추가 중 오류가 발생했습니다",
        variant: "destructive",
      });
    },
  });

  if (recordLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">기록을 찾을 수 없습니다</p>
      </div>
    );
  }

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
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            기록 상세
          </h1>
        </div>
      </div>

      {record.linkedRecordId && (
        <Card className="border-l-4 border-l-chart-3">
          <CardHeader>
            <h3 className="text-sm font-semibold flex items-center gap-2">
              <Link2 className="h-4 w-4" />
              연결된 기록
            </h3>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              이 기록은 이전 기록과 연결되어 있습니다
            </p>
          </CardContent>
        </Card>
      )}

      <Card className="shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback>기</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span
                  className="text-base font-semibold"
                  data-testid="text-author-name"
                >
                  작성자
                </span>
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  <time dateTime={record.createdAt.toString()}>
                    {format(new Date(record.createdAt), "yyyy년 M월 d일 HH:mm", {
                      locale: ko,
                    })}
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
                <Badge variant="outline">AI 중립화</Badge>
              )}
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="prose prose-sm max-w-none">
            <p
              className="text-base text-foreground leading-relaxed whitespace-pre-wrap"
              data-testid="text-content"
            >
              {record.content}
            </p>
          </div>

          {record.contentOriginal && record.aiSuggestionApplied && (
            <div className="border-t pt-4 space-y-2">
              <p className="text-xs font-medium text-muted-foreground">
                원본 텍스트 (AI 중립화 전)
              </p>
              <p className="text-sm text-muted-foreground italic bg-muted/50 p-3 rounded-md">
                {record.contentOriginal}
              </p>
            </div>
          )}

          {emotions.length > 0 && (
            <div className="border-t pt-4 space-y-3">
              <p className="text-sm font-medium text-muted-foreground">
                감정 카드
              </p>
              <div className="flex flex-wrap gap-2">
                {emotions.map((emotion) => (
                  <Badge key={emotion} variant="secondary">
                    {emotionLabels[emotion] || emotion}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {(record.mediaUrls as string[])?.length > 0 && (
            <div className="border-t pt-4 space-y-3">
              <p className="text-sm font-medium text-muted-foreground">
                첨부 이미지
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {(record.mediaUrls as string[]).map((url, idx) => (
                  <div
                    key={idx}
                    className="aspect-square bg-muted rounded-md overflow-hidden"
                  >
                    <img
                      src={url}
                      alt={`첨부 이미지 ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <CommentList
        comments={comments}
        onAddComment={(content) => commentMutation.mutate(content)}
        isLoading={commentsLoading || commentMutation.isPending}
      />
    </div>
  );
}
