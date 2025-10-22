import { NotificationPanel } from "@/components/notifications/NotificationPanel";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Notification } from "@shared/schema";

export default function NotificationsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
    onError: (error: any) => {
      toast({
        title: "오류",
        description: error.message || "알림 처리 중 오류가 발생했습니다",
        variant: "destructive",
      });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/notifications/read-all");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({
        title: "성공",
        description: "모든 알림을 읽음 처리했습니다",
      });
    },
    onError: (error: any) => {
      toast({
        title: "오류",
        description: error.message || "알림 처리 중 오류가 발생했습니다",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="space-y-6">
      <NotificationPanel
        notifications={notifications}
        onMarkAsRead={(id) => markAsReadMutation.mutate(id)}
        onMarkAllAsRead={() => markAllAsReadMutation.mutate()}
        isLoading={isLoading}
      />
    </div>
  );
}
