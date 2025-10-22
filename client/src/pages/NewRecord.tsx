import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RecordForm } from "@/components/records/RecordForm";
import { Link, useLocation } from "wouter";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { User } from "@shared/schema";
import { clientRecordSchema } from "@shared/schema";
import type { z } from "zod";

interface NewRecordPageProps {
  currentUser: User;
}

type ClientRecordInput = z.infer<typeof clientRecordSchema>;

export default function NewRecordPage({ currentUser }: NewRecordPageProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data: ClientRecordInput) => {
      const res = await apiRequest("POST", "/api/records", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/records"] });
      toast({
        title: "성공",
        description: "기록이 저장되었습니다",
      });
      setLocation("/records");
    },
    onError: (error: any) => {
      toast({
        title: "오류",
        description: error.message || "기록 저장 중 오류가 발생했습니다",
        variant: "destructive",
      });
    },
  });

  const handleAICheck = async (text: string) => {
    try {
      const res = await apiRequest("POST", "/api/ai/neutralize", {
        content: text,
      });
      const data = await res.json();
      return {
        needsNeutralization: data.original !== data.neutralized,
        suggestedText: data.neutralized,
      };
    } catch {
      return { needsNeutralization: false };
    }
  };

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
            새 기록 작성
          </h1>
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
            onSubmit={async (data) => createMutation.mutate(data)}
            onAICheck={handleAICheck}
            isLoading={createMutation.isPending}
          />
        </CardContent>
      </Card>
    </div>
  );
}
