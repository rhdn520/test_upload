import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmotionSelector } from "@/components/emotion/EmotionSelector";
import { AISuggestionPanel } from "./AISuggestionPanel";
import { CausalLinkPanel } from "./CausalLinkPanel";
import { Loader2, Upload, X, Image, FileText } from "lucide-react";
import { clientRecordSchema, type EmotionType, type TimeFlag, type Record as RecordType, type User } from "@shared/schema";
import { Card } from "@/components/ui/card";

const formSchema = clientRecordSchema.extend({
  emotionCards: z.array(z.enum(["happy", "confused", "sad", "angry", "excited", "tired", "anxious", "calm"])).optional(),
});

type RecordFormData = z.infer<typeof formSchema>;

interface RecordFormProps {
  personId: string;
  linkedRecord?: RecordType & { author: User };
  onSubmit: (data: RecordFormData) => Promise<void>;
  onAICheck?: (text: string) => Promise<{ needsNeutralization: boolean; suggestedText?: string }>;
  isLoading?: boolean;
}

const timeFlagLabels: Record<TimeFlag, string> = {
  before_school: "등교 전",
  at_school: "등교 중",
  after_school: "하교 후",
};

export function RecordForm({ personId, linkedRecord, onSubmit, onAICheck, isLoading }: RecordFormProps) {
  const [aiSuggestion, setAiSuggestion] = useState<{ original: string; suggested: string } | null>(null);
  const [isCheckingAI, setIsCheckingAI] = useState(false);
  const [mediaCount, setMediaCount] = useState(0);
  const [fileCount, setFileCount] = useState(0);

  const form = useForm<RecordFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      personId,
      content: "",
      timeFlag: "at_school",
      emotionCards: [],
      mediaUrls: [],
      fileUrls: [],
      visibility: "shared",
      linkedRecordId: linkedRecord?.id,
    },
  });

  const handleContentBlur = async () => {
    if (!onAICheck) return;
    
    const content = form.getValues("content");
    if (!content.trim() || content.length < 10) return;

    setIsCheckingAI(true);
    try {
      const result = await onAICheck(content);
      if (result.needsNeutralization && result.suggestedText) {
        setAiSuggestion({
          original: content,
          suggested: result.suggestedText,
        });
      }
    } catch (error) {
      console.error("AI check failed:", error);
    } finally {
      setIsCheckingAI(false);
    }
  };

  const handleAcceptSuggestion = () => {
    if (aiSuggestion) {
      form.setValue("content", aiSuggestion.suggested);
      form.setValue("contentOriginal", aiSuggestion.original);
      form.setValue("aiSuggestionApplied", true);
      setAiSuggestion(null);
    }
  };

  const handleDeclineSuggestion = () => {
    setAiSuggestion(null);
  };

  return (
    <div className="space-y-6">
      {linkedRecord && (
        <CausalLinkPanel linkedRecord={linkedRecord} />
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="timeFlag"
            render={({ field }) => (
              <FormItem>
                <FormLabel>시간대</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-timeflag">
                      <SelectValue placeholder="시간대를 선택하세요" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.entries(timeFlagLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value} data-testid={`option-${value}`}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormDescription className="text-xs">
                  기록이 작성된 시간대를 선택해주세요
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel>기록 내용</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="오늘 있었던 일을 자세히 작성해주세요..."
                    className="min-h-48 resize-y"
                    {...field}
                    disabled={isLoading}
                    data-testid="textarea-content"
                  />
                </FormControl>
                <div className="flex items-center justify-between gap-2 mt-2">
                  <FormDescription className="text-xs flex-1">
                    구체적이고 명확한 기록은 학생의 성장을 더 잘 이해하는 데 도움이 됩니다
                  </FormDescription>
                  {onAICheck && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleContentBlur}
                      disabled={isLoading || isCheckingAI || !form.watch("content")?.trim()}
                      data-testid="button-ai-neutralize"
                    >
                      {isCheckingAI ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          확인 중...
                        </>
                      ) : (
                        "AI 감정 중립화 확인"
                      )}
                    </Button>
                  )}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          {aiSuggestion && (
            <AISuggestionPanel
              originalText={aiSuggestion.original}
              suggestedText={aiSuggestion.suggested}
              onAccept={handleAcceptSuggestion}
              onDecline={handleDeclineSuggestion}
            />
          )}

          {isCheckingAI && (
            <AISuggestionPanel
              originalText=""
              suggestedText=""
              isLoading
              onAccept={() => {}}
              onDecline={() => {}}
            />
          )}

          <FormField
            control={form.control}
            name="emotionCards"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <EmotionSelector
                    value={field.value || []}
                    onChange={field.onChange}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-4 border-2 border-dashed hover-elevate">
                <div className="flex flex-col items-center justify-center gap-2 text-center">
                  <Image className="h-8 w-8 text-muted-foreground" />
                  <div className="text-sm font-medium">이미지/동영상 업로드</div>
                  <div className="text-xs text-muted-foreground">
                    최대 20개 (개발 중)
                  </div>
                  <Button type="button" variant="outline" size="sm" disabled>
                    <Upload className="mr-2 h-4 w-4" />
                    파일 선택
                  </Button>
                </div>
              </Card>

              <Card className="p-4 border-2 border-dashed hover-elevate">
                <div className="flex flex-col items-center justify-center gap-2 text-center">
                  <FileText className="h-8 w-8 text-muted-foreground" />
                  <div className="text-sm font-medium">문서 업로드</div>
                  <div className="text-xs text-muted-foreground">
                    최대 5개 (개발 중)
                  </div>
                  <Button type="button" variant="outline" size="sm" disabled>
                    <Upload className="mr-2 h-4 w-4" />
                    파일 선택
                  </Button>
                </div>
              </Card>
            </div>
          </div>

          <FormField
            control={form.control}
            name="visibility"
            render={({ field }) => (
              <FormItem>
                <FormLabel>공개 설정</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                  disabled={isLoading}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-visibility">
                      <SelectValue placeholder="공개 설정을 선택하세요" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="public">공개 - 모두에게 공개</SelectItem>
                    <SelectItem value="shared">공유 - 관련된 사람들만</SelectItem>
                    <SelectItem value="private">비공개 - 나만 보기</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="flex-1"
              disabled={isLoading}
              data-testid="button-submit-record"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  저장 중...
                </>
              ) : (
                "기록 저장"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
