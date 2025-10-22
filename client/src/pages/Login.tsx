import { LoginForm } from "@/components/auth/LoginForm";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import heroImage from '@assets/generated_images/Inclusive_learning_environment_hero_image_a4c42b98.png';

interface LoginPageProps {
  onLogin: (data: { email: string; password: string }) => Promise<void>;
  isLoading?: boolean;
}

export default function LoginPage({ onLogin, isLoading }: LoginPageProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <div
        className="relative w-full h-64 md:h-96 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.3), rgba(0,0,0,0.6)), url(${heroImage})`,
        }}
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
          <h1 className="text-3xl md:text-5xl font-bold text-white mb-4">
            꿈이자라는뜰
          </h1>
          <p className="text-base md:text-lg text-white/90 max-w-2xl">
            발달장애인의 성장 기록을 체계적으로 관리하고,
            <br className="hidden md:block" />
            신뢰할 수 있는 커뮤니케이션을 지원합니다
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-4 bg-background">
        <Card className="w-full max-w-md shadow-md">
          <CardHeader>
            <CardTitle className="text-2xl">로그인</CardTitle>
            <CardDescription>
              계정에 로그인하여 기록을 관리하세요
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm onSubmit={onLogin} isLoading={isLoading} />
          </CardContent>
          <CardFooter className="flex flex-col gap-2">
            <div className="text-sm text-muted-foreground text-center">
              계정이 없으신가요?{" "}
              <Link
                href="/register"
                className="text-primary hover:underline font-medium"
                data-testid="link-register"
              >
                회원가입
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
