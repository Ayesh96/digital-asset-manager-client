import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, RegisterFormValues } from "@/lib/validation";
import { cn } from "@/lib/utils"; // Assuming you have a cn utility for classnames
import { customResolver } from "@/globals/constants/customResolver";
import { PasswordInput } from "@/components/ui/password-input";
import { Checkbox } from "@/components/ui/checkbox";
import { Link } from "wouter";

interface RegisterFormProps {
  initialEmail?: string;
}

export function RegisterForm({ initialEmail }: RegisterFormProps) {
  const { registerMutation } = useAuth();
  // Remove showPassword and showConfirmPassword state as PasswordInput handles it internally
  // const [showPassword, setShowPassword] = useState(false);
  // const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const form = useForm<RegisterFormValues>({
    resolver: customResolver(registerSchema),
    mode: 'all',
    defaultValues: {
      name: "",
      username: "",
      email: initialEmail || "",
      password: "",
      confirmPassword: "",
      teamName: "",
      consent: false,
    },
  });

  const onSubmit = (data: RegisterFormValues) => {
    // Exclude confirmPassword and consent from the data sent to the mutation
    const { confirmPassword, consent, ...dataToRegister } = data;
    registerMutation.mutate(dataToRegister);
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {/* Full Name */}
      <div className="space-y-2">
        <Label htmlFor="register-name">Full Name</Label>
        <Input
          id="register-name"
          type="text"
          placeholder="Enter your full name"
          {...form.register("name")}
          disabled={registerMutation.isPending}
        />
        {form.formState.errors.name && (
          <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
        )}
      </div>

      {/* Email */}
      <div className="space-y-2">
        <Label htmlFor="register-email">Email</Label>
        <Input
          id="register-email"
          type="email"
          placeholder="Enter your email"
          {...form.register("email")}
          disabled={registerMutation.isPending}
        />
        {form.formState.errors.email && (
          <p className="text-sm text-red-500">{form.formState.errors.email.message}</p>
        )}
      </div>

      {/* Username */}
      <div className="space-y-2">
        <Label htmlFor="register-username">Username</Label>
        <Input
          id="register-username"
          type="text"
          placeholder="Choose a username"
          {...form.register("username")}
          disabled={registerMutation.isPending}
        />
        {form.formState.errors.username && (
          <p className="text-sm text-red-500">{form.formState.errors.username.message}</p>
        )}
      </div>

      {/* Team Name */}
      <div className="space-y-2">
        <Label htmlFor="register-team-name">Team Name</Label>
        <Input
          id="register-team-name"
          type="text"
          placeholder="Enter your team name"
          {...form.register("teamName")}
          disabled={registerMutation.isPending}
        />
        {form.formState.errors.teamName && (
          <p className="text-sm text-red-500">{form.formState.errors.teamName.message}</p>
        )}
      </div>

      {/* Password */}
      <div className="space-y-2">
        <Label htmlFor="register-password">Password</Label>
        <PasswordInput // Use PasswordInput component
          id="register-password"
          placeholder="Create a password"
          {...form.register("password")}
          disabled={registerMutation.isPending}
        />
        {form.formState.errors.password && (
          <p className="text-sm text-red-500">{form.formState.errors.password.message}</p>
        )}
        {/* Password validation rules display */}
        <ul className="text-xs text-gray-500 list-disc pl-5 space-y-1 mt-2">
          <li className={cn(
            form.watch("password") && form.watch("password").length >= 8 ? "text-green-600" : ""
          )}>At least 8 characters</li>
          <li className={cn(
            form.watch("password") && /[a-z]/.test(form.watch("password")) ? "text-green-600" : ""
          )}>One lowercase letter</li>
          <li className={cn(
            form.watch("password") && /[A-Z]/.test(form.watch("password")) ? "text-green-600" : ""
          )}>One uppercase letter</li>
          <li className={cn(
            form.watch("password") && /[0-9]/.test(form.watch("password")) ? "text-green-600" : ""
          )}>One number</li>
          <li className={cn(
            form.watch("password") && /[^a-zA-Z0-9]/.test(form.watch("password")) ? "text-green-600" : ""
          )}>One special character</li>
        </ul>
      </div>

      {/* Confirm Password */}
      <div className="space-y-2">
        <Label htmlFor="register-confirm-password">Confirm Password</Label>
        <PasswordInput // Use PasswordInput component
          id="register-confirm-password"
          placeholder="Confirm your password"
          {...form.register("confirmPassword")}
          disabled={registerMutation.isPending}
        />
        {form.formState.errors.confirmPassword && (
          <p className="text-sm text-red-500">{form.formState.errors.confirmPassword.message}</p>
        )}
      </div>

      {/* GDPR Consent */}
      <div className="flex items-start space-x-3 pt-2">
        <Checkbox
          id="consent"
          checked={form.watch("consent")}
          onCheckedChange={(checked) => form.setValue("consent", checked === true)}
          className={cn(
            form.formState.errors.consent ? "border-red-500" : ""
          )}
        />
        <div className="grid gap-1.5 leading-none">
          <Label
            htmlFor="consent"
            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
          >
            I agree to the{" "}
            <a href="http://localhost:5174/privacy-policy" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              Privacy Policy
            </a>{" "}
            and{" "}
            <a href="http://localhost:5174/terms-of-service" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              Terms of Service
            </a>
          </Label>
          {form.formState.errors.consent && (
            <p className="text-xs text-red-500">
              {form.formState.errors.consent.message}
            </p>
          )}
        </div>
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={registerMutation.isPending}
      >
        {registerMutation.isPending && (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        )}
        Create Account
      </Button>
    </form>
  );
}
