import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest, getQueryFn } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';
import { API_SET_PASSWORD, API_TEAM_INVITATIONS } from '@/globals/constants/endpoints';
import { Invitation, Team } from '@shared/schema'; // Import Team
import { AlertCircle } from 'lucide-react';
import { customResolver } from '@/globals/constants/customResolver';
import { PasswordInput } from '@/components/ui/password-input'; // Import PasswordInput
import { LoadingScreen } from '@/components/common/loading-screen';

const passwordSchema = z.object({
  name: z.string().min(3, { message: "Name must be at least 3 characters." }).max(50, { message: "Name must not exceed 50 characters." }),
  username: z.string().min(3, { message: "Username must be at least 3 characters." }).max(20, { message: "Username must not exceed 20 characters." }).regex(/^[a-zA-Z0-9_]+$/, { message: "Username can only contain letters, numbers, and underscores." }),
  password: z.string().min(8, { message: "Password must be at least 8 characters." }).max(50, { message: "Password must not exceed 50 characters." })
    .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter." })
    .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter." })
    .regex(/[0-9]/, { message: "Password must contain at least one number." })
    .regex(/[^a-zA-Z0-9]/, { message: "Password must contain at least one special character." }),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type PasswordFormData = z.infer<typeof passwordSchema>;

const SetPasswordPage = () => {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const token = new URLSearchParams(window.location.search).get('token');

  const { data: invitation, isLoading: isInvitationLoading, error: invitationError } = useQuery<Invitation & { team: Team }>({
    queryKey: [`${API_TEAM_INVITATIONS}/${token}`],
    queryFn: getQueryFn({ on401: 'throw' }),
    enabled: !!token,
  });

  const form = useForm<PasswordFormData>({
    resolver: customResolver(passwordSchema),
    mode: 'all', // Ensure mode: 'all' is present
    defaultValues: {
      name: '',
      username: '',
      password: '',
      confirmPassword: '',
    },
  });

  const setPasswordMutation = useMutation({
    mutationFn: async (data: PasswordFormData) => {
      const res = await apiRequest('POST', API_SET_PASSWORD, { ...data, token });
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: 'Password set successfully',
        description: 'You can now log in with your new password.',
      });
      setLocation('/auth');
    },
    onError: (error: Error) => {
      toast({
        title: 'Failed to set password',
        description: error.message,
        variant: 'destructive',
      });
    },
  });

  const onSubmit = (data: PasswordFormData) => {
    setPasswordMutation.mutate(data);
  };

  if (isInvitationLoading) {
    return <LoadingScreen />;
  }

  if (invitationError || !invitation || !invitation.team) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-full max-w-md p-8 space-y-8 bg-card rounded-lg shadow-lg text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-destructive" />
          <h1 className="text-2xl font-semibold text-foreground">Invalid Invitation</h1>
          <p className="text-muted-foreground">
            The invitation link is invalid, expired, or has already been used.
            Please contact your team administrator to request a new invitation.
          </p>
          <Button onClick={() => setLocation('/auth')} className="w-full">
            Go to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-full max-w-md p-8 space-y-8 bg-card rounded-lg shadow-lg">
        <div className="text-center">
          <h1 className="text-2xl font-semibold">Welcome to {invitation.team.name}!</h1>
          <p className="text-muted-foreground">You have been invited to join a team. Create your account below.</p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="Choose a unique username" {...field} autoComplete='username' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <PasswordInput placeholder="Enter your password" {...field} autoComplete='new-password' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm Password</FormLabel>
                  <FormControl>
                    <PasswordInput placeholder="Confirm your password" {...field} autoComplete='new-password' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={setPasswordMutation.isPending}>
              {setPasswordMutation.isPending ? 'Setting Up Account...' : 'Create Account'}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};

export default SetPasswordPage;