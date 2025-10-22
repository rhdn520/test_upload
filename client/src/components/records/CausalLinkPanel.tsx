import { Link2, Calendar, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Record as RecordType, User as UserType } from "@shared/schema";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface CausalLinkPanelProps {
  linkedRecord: RecordType & { author: UserType };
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

export function CausalLinkPanel({ linkedRecord }: CausalLinkPanelProps) {
  return (
    <Card className="border-l-4 border-l-chart-2 bg-chart-2/5 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
          <Link2 className="h-4 w-4 text-chart-2" />
          연결된 기록 (맥락 이해)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <User className="h-3.5 w-3.5" />
          <span>{linkedRecord.author.name}</span>
          <Badge variant="secondary" className="text-xs">
            {linkedRecord.author.role === "teacher" ? "교사" : linkedRecord.author.role === "guardian" ? "보호자" : "본인"}
          </Badge>
          <Calendar className="h-3.5 w-3.5 ml-2" />
          <span>{format(new Date(linkedRecord.createdAt), "M월 d일 HH:mm", { locale: ko })}</span>
          <Badge className={`${timeFlagColors[linkedRecord.timeFlag]} text-xs ml-auto`}>
            {timeFlagLabels[linkedRecord.timeFlag]}
          </Badge>
        </div>

        <p className="text-sm text-foreground bg-background border border-border rounded-md p-3 line-clamp-3">
          {linkedRecord.content}
        </p>

        <p className="text-xs text-muted-foreground italic">
          이 기록은 학생의 상태를 이해하는 데 도움이 될 수 있습니다.
        </p>
      </CardContent>
    </Card>
  );
}
