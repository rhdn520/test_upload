import { FileText, MessageSquare, Users, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import type { User } from "@shared/schema";

interface DashboardStats {
  totalRecords: number;
  unreadComments: number;
  relationships: number;
  thisWeekRecords: number;
}

interface DashboardPageProps {
  user: User;
  stats: DashboardStats;
}

const roleGreetings: Record<string, string> = {
  teacher: "선생님",
  guardian: "보호자님",
  person: "님",
};

export default function DashboardPage({ user, stats }: DashboardPageProps) {
  const greeting = roleGreetings[user.role] || "";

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
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">전체 기록</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total-records">
              {stats.totalRecords}
            </div>
            <p className="text-xs text-muted-foreground">
              누적된 성장의 기록
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">이번 주 기록</CardTitle>
            <TrendingUp className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-2" data-testid="stat-week-records">
              {stats.thisWeekRecords}
            </div>
            <p className="text-xs text-muted-foreground">
              지난 7일 동안
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">미확인 댓글</CardTitle>
            <MessageSquare className="h-4 w-4 text-chart-3" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-chart-3" data-testid="stat-unread-comments">
              {stats.unreadComments}
            </div>
            <p className="text-xs text-muted-foreground">
              확인이 필요합니다
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">연결된 관계</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-relationships">
              {stats.relationships}
            </div>
            <p className="text-xs text-muted-foreground">
              함께하는 사람들
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>빠른 시작</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Link href="/records/new">
            <Button className="w-full h-20 text-lg" data-testid="button-new-record">
              <FileText className="mr-2 h-5 w-5" />
              새 기록 작성
            </Button>
          </Link>

          <Link href="/records">
            <Button variant="outline" className="w-full h-20 text-lg" data-testid="button-view-records">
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
          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">Understanding (맥락에 대한 이해)</h3>
            <p>
              행동의 배경과 인과 관계를 한눈에 파악할 수 있도록 다양한 주체의 기록을 시간축 상에서 연결합니다.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">Reliable (신뢰 관계의 유지)</h3>
            <p>
              AI를 통해 감정적 표현을 중립적 언어로 재구성하여 기록의 신뢰도를 높입니다.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">Valuable (추가 가치의 창출)</h3>
            <p>
              축적된 기록을 바탕으로 발달장애인의 특성 및 역량 프로필을 생성하여 성장을 지원합니다.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
