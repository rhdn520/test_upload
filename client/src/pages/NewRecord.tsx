import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RecordForm } from "@/components/records/RecordForm";
import { Link } from "wouter";
import type { InsertRecord, Record as RecordType, User } from "@shared/schema";

interface NewRecordPageProps {
  currentUser: User;
  linkedRecord?: RecordType & { author: User };
  onSubmit: (data: InsertRecord) => Promise<void>;
  onAICheck?: (text: string) => Promise<{ needsNeutralization: boolean; suggestedText?: string }>;
  isLoading?: boolean;
}

export default function NewRecordPage({
  currentUser,
  linkedRecord,
  onSubmit,
  onAICheck,
  isLoading,
}: NewRecordPageProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/records">
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">새 기록 작성</h1>
          <p className="text-muted-foreground mt-1">
            오늘의 성장 순간을 기록하세요
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>기록 정보</CardTitle>
        </CardHeader>
        <CardContent>
          <RecordForm
            personId={currentUser.id}
            linkedRecord={linkedRecord}
            onSubmit={onSubmit}
            onAICheck={onAICheck}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>
    </div>
  );
}
