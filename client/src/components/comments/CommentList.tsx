import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Loader2, MessageSquare } from "lucide-react";
import type { Comment, User } from "@shared/schema";
import { insertCommentSchema } from "@shared/schema";
import { format } from "date-fns";
import { ko } from "date-fns/locale";

interface CommentListProps {
  comments: (Comment & { author: User })[];
  onAddComment: (content: string) => Promise<void>;
  isLoading?: boolean;
}

const commentFormSchema = z.object({
  content: z.string().min(1, "댓글 내용을 입력하세요"),
});

type CommentFormData = z.infer<typeof commentFormSchema>;

export function CommentList({ comments, onAddComment, isLoading }: CommentListProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<CommentFormData>({
    resolver: zodResolver(commentFormSchema),
    defaultValues: {
      content: "",
    },
  });

  const handleSubmit = async (data: CommentFormData) => {
    setIsSubmitting(true);
    try {
      await onAddComment(data.content);
      form.reset();
    } catch (error) {
      console.error("Failed to add comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          댓글 {comments.length}개
        </h3>

        {comments.length === 0 ? (
          <Card className="border-2 border-dashed">
            <CardContent className="py-8 text-center">
              <p className="text-sm text-muted-foreground">
                첫 번째 댓글을 작성해보세요
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {comments.map((comment) => (
              <Card key={comment.id} data-testid={`comment-${comment.id}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="text-xs">
                        {comment.author.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium">{comment.author.name}</span>
                      <time className="text-xs text-muted-foreground">
                        {format(new Date(comment.createdAt), "M월 d일 HH:mm", { locale: ko })}
                      </time>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-sm text-foreground whitespace-pre-wrap">
                    {comment.content}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Card>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        placeholder="댓글을 입력하세요..."
                        className="min-h-24 resize-none"
                        {...field}
                        disabled={isSubmitting || isLoading}
                        data-testid="textarea-comment"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={isSubmitting || isLoading}
                  data-testid="button-submit-comment"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      작성 중...
                    </>
                  ) : (
                    "댓글 작성"
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
