import { NotificationPanel } from "@/components/notifications/NotificationPanel";
import type { Notification } from "@shared/schema";

interface NotificationsPageProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => Promise<void>;
  onMarkAllAsRead: () => Promise<void>;
  isLoading?: boolean;
}

export default function NotificationsPage({
  notifications,
  onMarkAsRead,
  onMarkAllAsRead,
  isLoading,
}: NotificationsPageProps) {
  return (
    <div className="space-y-6">
      <NotificationPanel
        notifications={notifications}
        onMarkAsRead={onMarkAsRead}
        onMarkAllAsRead={onMarkAllAsRead}
        isLoading={isLoading}
      />
    </div>
  );
}
