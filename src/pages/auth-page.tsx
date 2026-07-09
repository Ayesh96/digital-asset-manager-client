import { useAuth } from "@/hooks/use-auth";
import { Redirect } from "wouter";
import { AuthHero } from "@/components/auth/auth-hero";
import { AuthForm } from "@/components/auth/auth-form";
import { LoadingScreen } from "@/components/common/loading-screen";
import { ModeToggle } from "@/components/mode-toggle";

export default function AuthPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  if (user) {
    return <Redirect to="/" />;
  }

  return (
    <div className="relative min-h-screen bg-background flex items-center justify-center p-4">
      <div className="absolute top-6 right-6 z-50">
        <ModeToggle />
      </div>
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        <div className="w-full max-w-md mx-auto order-first lg:order-last">
          <AuthForm />
        </div>
        <div className="order-last lg:order-first">
          <AuthHero />
        </div>
      </div>
    </div>
  );
}
