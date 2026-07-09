import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";
import { GoogleAuthButton } from "./google-auth-button";

interface AuthFormProps {
  initialEmail?: string;
}

export function AuthForm({ initialEmail }: AuthFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Welcome to Digital Asset Manager</CardTitle>
        <CardDescription>
          Sign in to your account or create a new one to get started.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-4 mb-4">
          <GoogleAuthButton />
        </div>
        <div className="relative mb-4">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>
        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Sign In</TabsTrigger>
            <TabsTrigger value="register">Sign Up</TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4">
            <LoginForm initialEmail={initialEmail} />
          </TabsContent>

          <TabsContent value="register" className="space-y-4">
            <RegisterForm initialEmail={initialEmail} />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
