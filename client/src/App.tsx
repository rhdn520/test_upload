import { Switch, Route, useLocation, Redirect } from "wouter";
import { useState, useEffect } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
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

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [location, setLocation] = useLocation();

  const handleLogin = async (data: { email: string; password: string }) => {
    console.log("Login:", data);
    setUser({
      id: "1",
      email: data.email,
      name: "테스트 사용자",
      role: "teacher",
      password: "",
      createdAt: new Date(),
    });
    setLocation("/");
  };

  const handleRegister = async (data: { name: string; email: string; password: string; role: "teacher" | "guardian" | "person" }) => {
    console.log("Register:", data);
    setUser({
      id: "1",
      email: data.email,
      name: data.name,
      role: data.role,
      password: "",
      createdAt: new Date(),
    });
    setLocation("/");
  };

  const handleLogout = () => {
    setUser(null);
    setLocation("/login");
  };

  const isAuthPage = location === "/login" || location === "/register";

  useEffect(() => {
    if (!user && !isAuthPage) {
      setLocation("/login");
    }
  }, [user, isAuthPage, setLocation]);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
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
                      <DashboardPage
                        user={user}
                        stats={{
                          totalRecords: 0,
                          unreadComments: 0,
                          relationships: 0,
                          thisWeekRecords: 0,
                        }}
                      />
                    </Route>

                    <Route path="/records">
                      <RecordsPage records={[]} />
                    </Route>

                    <Route path="/records/new">
                      <NewRecordPage currentUser={user} onSubmit={async () => {}} />
                    </Route>

                    <Route path="/records/:id">
                      {(params) => (
                        <RecordDetailPage
                          record={{
                            id: params.id,
                            authorId: "1",
                            personId: "1",
                            content: "샘플 기록",
                            timeFlag: "at_school",
                            emotionCards: [],
                            mediaUrls: [],
                            fileUrls: [],
                            visibility: "shared",
                            aiSuggestionApplied: false,
                            contentOriginal: null,
                            linkedRecordId: null,
                            createdAt: new Date(),
                            updatedAt: new Date(),
                            author: user,
                          }}
                          comments={[]}
                          onAddComment={async () => {}}
                        />
                      )}
                    </Route>

                    <Route path="/notifications">
                      <NotificationsPage
                        notifications={[]}
                        onMarkAsRead={async () => {}}
                        onMarkAllAsRead={async () => {}}
                      />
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
      </TooltipProvider>
    </QueryClientProvider>
  );
}
