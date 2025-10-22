import { Bell, Check, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Notification } from "@shared/schema";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface NotificationPanelProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => Promise<void>;
  onMarkAllAsRead: () => Promise<void>;
  isLoading?: boolean;
}

export function NotificationPanel({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  isLoading,
}: NotificationPanelProps) {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold">알림</h2>
          {unreadCount > 0 && (
            <Badge variant="destructive" data-testid="badge-unread-count">
              {unreadCount}개
            </Badge>
          )}
        </div>

        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={onMarkAllAsRead}
            data-testid="button-mark-all-read"
          >
            <Check className="mr-2 h-4 w-4" />
            모두 읽음
          </Button>
        )}
      </div>

      {notifications.length === 0 ? (
        <Card className="border-2 border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center gap-4">
            <Bell className="h-12 w-12 text-muted-foreground opacity-50" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">알림이 없습니다</p>
              <p className="text-xs text-muted-foreground">
                새로운 활동이 있으면 여기에 표시됩니다
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {notifications.map((notification) => (
            <Card
              key={notification.id}
              className={cn(
                "transition-all hover-elevate cursor-pointer",
                !notification.isRead && "border-l-4 border-l-primary bg-primary/5"
              )}
              onClick={() => !notification.isRead && onMarkAsRead(notification.id)}
              data-testid={`notification-${notification.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 space-y-1">
                    <CardTitle className="text-sm font-semibold">
                      {notification.title}
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(notification.createdAt), "M월 d일 HH:mm", { locale: ko })}
                    </p>
                  </div>

                  {!notification.isRead && (
                    <Badge variant="default" className="text-xs">
                      새 알림
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-sm text-foreground">
                  {notification.message}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
