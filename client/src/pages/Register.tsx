import { RegisterForm } from "@/components/auth/RegisterForm";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface RegisterPageProps {
  onRegister: (data: { name: string; email: string; password: string; role: "teacher" | "guardian" | "person" }) => Promise<void>;
  isLoading?: boolean;
}

export default function RegisterPage({ onRegister, isLoading }: RegisterPageProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <Card className="w-full max-w-md shadow-md">
        <CardHeader>
          <CardTitle className="text-2xl">회원가입</CardTitle>
          <CardDescription>
            '꿈이자라는뜰'에 오신 것을 환영합니다
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RegisterForm onSubmit={onRegister} isLoading={isLoading} />
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <div className="text-sm text-muted-foreground text-center">
            이미 계정이 있으신가요?{" "}
            <Link href="/login">
              <a className="text-primary hover:underline font-medium" data-testid="link-login">
                로그인
              </a>
            </Link>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
