import { FileText, MessageSquare, Users, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import type { User, Record } from "@shared/schema";

interface DashboardPageProps {
  user: User;
}

const roleGreetings: Record<string, string> = {
  teacher: "선생님",
  guardian: "보호자님",
  person: "님",
};

export default function DashboardPage({ user }: DashboardPageProps) {
  const greeting = roleGreetings[user.role] || "";

  const { data: records = [], isLoading: recordsLoading } = useQuery<Record[]>({
    queryKey: ["/api/records"],
  });

  const totalRecords = records.length;
  const now = new Date();
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thisWeekRecords = records.filter(
    (r) => new Date(r.createdAt) >= oneWeekAgo
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          안녕하세요, {user.name}{greeting}
        </h1>
        <p className="text-muted-foreground mt-1">
          오늘도 의미 있는 성장의 기록을 남겨보세요
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">전체 기록</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-records">
              {recordsLoading ? "..." : totalRecords}
            </div>
            <p className="text-xs text-muted-foreground">누적된 성장의 기록</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">이번 주 기록</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div
              className="text-2xl font-bold text-chart-2"
              data-testid="stat-week-records"
            >
              {recordsLoading ? "..." : thisWeekRecords}
            </div>
            <p className="text-xs text-muted-foreground">지난 7일 동안</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">미확인 댓글</CardTitle>
            <MessageSquare className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div
              className="text-2xl font-bold text-chart-3"
              data-testid="stat-unread-comments"
            >
              0
            </div>
            <p className="text-xs text-muted-foreground">확인이 필요합니다</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">연결된 관계</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-relationships">
              0
            </div>
            <p className="text-xs text-muted-foreground">함께하는 사람들</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>빠른 시작</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Link href="/records/new">
            <Button
              className="w-full h-20 text-lg"
              data-testid="button-new-record"
            >
              <FileText className="mr-2 h-5 w-5" />새 기록 작성
            </Button>
          </Link>

          <Link href="/records">
            <Button
              variant="outline"
              className="w-full h-20 text-lg"
              data-testid="button-view-records"
            >
              기록 보기
            </Button>
          </Link>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>플랫폼 소개</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <div>
            <h3 className="font-semibold text-foreground mb-2">
              📝 AI 감정 중립화
            </h3>
            <p>
              감정적 표현을 객관적이고 중립적인 톤으로 자동 변환하여, 모든
              관계자가 편안하게 소통할 수 있도록 돕습니다.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">
              🔗 인과 시각화
            </h3>
            <p>
              보호자의 등교 전 기록과 교사의 학교 내 기록이 자동으로 연결되어,
              성장의 맥락을 더 잘 이해할 수 있습니다.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-foreground mb-2">
              👥 안전한 공유
            </h3>
            <p>
              역할 기반 접근 제어로 교사, 보호자, 본인이 안전하게 기록을 관리하고
              공유할 수 있습니다.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
