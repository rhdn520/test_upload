import { useState } from "react";
import { RecordTimeline } from "@/components/records/RecordTimeline";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Filter } from "lucide-react";
import { Link } from "wouter";
import type { Record as RecordType, User, TimeFlag } from "@shared/schema";

interface RecordsPageProps {
  records: (RecordType & { author: User; _count?: { comments: number } })[];
  isLoading?: boolean;
  onFilterChange?: (filter: { timeFlag?: TimeFlag }) => void;
}

export default function RecordsPage({ records, isLoading, onFilterChange }: RecordsPageProps) {
  const [timeFlagFilter, setTimeFlagFilter] = useState<TimeFlag | "all">("all");

  const handleTimeFlagChange = (value: string) => {
    const newValue = value as TimeFlag | "all";
    setTimeFlagFilter(newValue);
    if (onFilterChange) {
      onFilterChange({ timeFlag: newValue === "all" ? undefined : newValue });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">기록</h1>
          <p className="text-muted-foreground mt-1">
            모든 성장의 순간을 확인하세요
          </p>
        </div>

        <Link href="/records/new">
          <Button data-testid="button-create-record">
            <Plus className="mr-2 h-4 w-4" />
            새 기록 작성
          </Button>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <Select value={timeFlagFilter} onValueChange={handleTimeFlagChange}>
          <SelectTrigger className="w-48" data-testid="select-filter-timeflag">
            <SelectValue placeholder="시간대 필터" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체</SelectItem>
            <SelectItem value="before_school">등교 전</SelectItem>
            <SelectItem value="at_school">등교 중</SelectItem>
            <SelectItem value="after_school">하교 후</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <RecordTimeline records={records} isLoading={isLoading} />
    </div>
  );
}
