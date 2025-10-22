import { Home, FileText, Users, Bell } from "lucide-react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

interface NavigationProps {
  className?: string;
}

const navItems = [
  { href: "/", label: "홈", icon: Home, testId: "link-home" },
  { href: "/records", label: "기록", icon: FileText, testId: "link-records" },
  { href: "/relationships", label: "관계", icon: Users, testId: "link-relationships" },
  { href: "/notifications", label: "알림", icon: Bell, testId: "link-notifications" },
];

export function Navigation({ className }: NavigationProps) {
  const [location] = useLocation();

  return (
    <nav className={cn("flex flex-col gap-1 p-4", className)}>
      {navItems.map((item) => {
        const isActive = location === item.href;
        const Icon = item.icon;

        return (
          <Link key={item.href} href={item.href}>
            <a
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover-elevate active-elevate-2",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground"
              )}
              data-testid={item.testId}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </a>
          </Link>
        );
      })}
    </nav>
  );
}

// Mobile bottom navigation
export function MobileNavigation({ className }: NavigationProps) {
  const [location] = useLocation();

  return (
    <nav className={cn("fixed bottom-0 left-0 right-0 z-40 border-t bg-background md:hidden", className)}>
      <div className="flex items-center justify-around px-2 py-3">
        {navItems.map((item) => {
          const isActive = location === item.href;
          const Icon = item.icon;

          return (
            <Link key={item.href} href={item.href}>
              <a
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg px-4 py-2 text-xs font-medium transition-colors hover-elevate active-elevate-2",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
                data-testid={`${item.testId}-mobile`}
              >
                <Icon className={cn("h-5 w-5", isActive && "text-primary")} />
                <span>{item.label}</span>
              </a>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
