import { Switch, Route, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { queryClient, apiRequest } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/layout/Header";
import { Navigation, MobileNavigation } from "@/components/layout/Navigation";
import LoginPage from "@/pages/Login";
import RegisterPage from "@/pages/Register";
import DashboardPage from "@/pages/Dashboard";
import RecordsPage from "@/pages/Records";
import RecordDetailPage from "@/pages/RecordDetail";
import NewRecordPage from "@/pages/NewRecord";
import NotificationsPage from "@/pages/Notifications";
import NotFound from "@/pages/not-found";
import type { User } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

function AppContent() {
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { data: user, isLoading, refetch } = useQuery<User | null>({
    queryKey: ["/api/auth/me"],
    retry: false,
    queryFn: async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (!res.ok) return null;
        return await res.json();
      } catch {
        return null;
      }
    },
  });

  const handleLogin = async (data: { email: string; password: string }) => {
    try {
      const res = await apiRequest("POST", "/api/auth/login", data);
      const user = await res.json();
      await refetch();
      setLocation("/");
      toast({
        title: "로그인 성공",
        description: `${user.name}님, 환영합니다!`,
      });
    } catch (error: any) {
      toast({
        title: "로그인 실패",
        description: error.message || "이메일 또는 비밀번호가 올바르지 않습니다",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleRegister = async (data: {
    name: string;
    email: string;
    password: string;
    role: "teacher" | "guardian" | "person";
  }) => {
    try {
      const res = await apiRequest("POST", "/api/auth/register", data);
      const user = await res.json();
      await refetch();
      setLocation("/");
      toast({
        title: "회원가입 성공",
        description: `${user.name}님, 환영합니다!`,
      });
    } catch (error: any) {
      toast({
        title: "회원가입 실패",
        description: error.message || "회원가입 중 오류가 발생했습니다",
        variant: "destructive",
      });
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      await apiRequest("POST", "/api/auth/logout");
      await refetch();
      setLocation("/login");
      toast({
        title: "로그아웃",
        description: "로그아웃되었습니다",
      });
    } catch (error: any) {
      toast({
        title: "오류",
        description: "로그아웃 중 오류가 발생했습니다",
        variant: "destructive",
      });
    }
  };

  const isAuthPage = location === "/login" || location === "/register";

  useEffect(() => {
    if (!isLoading && !user && !isAuthPage) {
      setLocation("/login");
    }
  }, [user, isAuthPage, setLocation, isLoading]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {user && !isAuthPage ? (
        <div className="flex min-h-screen flex-col">
          <Header user={user} onLogout={handleLogout} unreadNotifications={0} />

          <div className="flex flex-1">
            <aside className="hidden md:block w-64 border-r bg-background">
              <Navigation />
            </aside>

            <main className="flex-1 overflow-auto p-4 md:p-6 pb-20 md:pb-6">
              <div className="max-w-5xl mx-auto">
                <Switch>
                  <Route path="/">
                    <DashboardPage user={user} />
                  </Route>

                  <Route path="/records">
                    <RecordsPage />
                  </Route>

                  <Route path="/records/new">
                    <NewRecordPage currentUser={user} />
                  </Route>

                  <Route path="/records/:id">
                    {(params) => <RecordDetailPage recordId={params.id} />}
                  </Route>

                  <Route path="/notifications">
                    <NotificationsPage />
                  </Route>

                  <Route path="/relationships">
                    <div className="space-y-6">
                      <h1 className="text-2xl font-bold">관계 관리</h1>
                      <p className="text-muted-foreground">개발 중입니다</p>
                    </div>
                  </Route>

                  <Route component={NotFound} />
                </Switch>
              </div>
            </main>
          </div>

          <MobileNavigation />
        </div>
      ) : (
        <Switch>
          <Route path="/login">
            <LoginPage onLogin={handleLogin} />
          </Route>

          <Route path="/register">
            <RegisterPage onRegister={handleRegister} />
          </Route>

          <Route>
            <LoginPage onLogin={handleLogin} />
          </Route>
        </Switch>
      )}

      <Toaster />
    </>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
