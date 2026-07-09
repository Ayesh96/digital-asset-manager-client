import { API_LOGIN, API_FIREBASE_LOGIN, API_LOGOUT, API_REGISTER, API_REMOVE_TEAM_MEMBER, API_TEAM_INVITATIONS, API_TEAM_MEMBERS, API_USER } from "@/globals/constants/endpoints";
import { useToast } from "@/hooks/use-toast";
import { InsertInvitation, InsertUser, User as SelectUser, TeamMember } from "@shared/schema";
import {
  useMutation,
  UseMutationResult,
  useQuery,
} from "@tanstack/react-query";
import { createContext, ReactNode, useContext } from "react";
import { useLocation } from "wouter"; // Import useLocation
import { apiRequest, getQueryFn, queryClient } from "../lib/queryClient";
import { RegisterFormValues } from "@/lib/validation";
import { useAnalytics } from "./use-analytics";
import { useEffect } from "react";

type AuthContextType = {
  user: (SelectUser & { teamId?: string }) | null;
  isLoading: boolean;
  error: Error | null;
  teamMembers: (TeamMember & { user: SelectUser })[] | null; // Updated to reflect backend change
  loginMutation: UseMutationResult<SelectUser, Error, LoginData>;
  logoutMutation: UseMutationResult<void, Error, void>;
  registerMutation: UseMutationResult<SelectUser, Error, RegisterData>;
  inviteUserMutation: UseMutationResult<any, Error, InsertInvitation>;
  removeTeamMemberMutation: UseMutationResult<any, Error, string>;
  resendInvitationMutation: UseMutationResult<any, Error, string>;
  cancelInvitationMutation: UseMutationResult<any, Error, string>;
  firebaseLoginMutation: UseMutationResult<SelectUser, Error, string>;
};

type LoginData = Pick<InsertUser, "username"> & { password?: string };
type RegisterData = Omit<RegisterFormValues, "confirmPassword" | "consent">;

export const AuthContext = createContext<AuthContextType | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [, setLocation] = useLocation(); // Get setLocation from useLocation hook
  const { trackIdentify, trackAuth } = useAnalytics();

  const {
    data: user,
    error,
    isLoading,
  } = useQuery<SelectUser | undefined, Error>({
    queryKey: [API_USER],
    queryFn: getQueryFn({ on401: "returnNull" }),
  });

  const { data: teamMembers } = useQuery<(TeamMember & { user: SelectUser })[], Error>({
    queryKey: [API_TEAM_MEMBERS, user?.id], // Add userId to the queryKey
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!user, // Only fetch team members if the user is logged in
  });

  useEffect(() => {
    if (user) {
      trackIdentify(user.id, {
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role
      });
    }
  }, [user, trackIdentify]);

  const loginMutation = useMutation({
    mutationFn: async (credentials: LoginData) => {
      const res = await apiRequest("POST", API_LOGIN, credentials);
      return await res.json();
    },
    onSuccess: (user: SelectUser) => {
      queryClient.setQueryData([API_USER], user);
      toast({
        title: "Login successful",
        description: `Welcome, ${user.name}!`, // Added toast
      });
      trackAuth('login', 'success');

      // Check for a redirect parameter in the URL
      const params = new URLSearchParams(window.location.search);
      const redirectTo = params.get('redirect');

      if (redirectTo) {
        // Only allow relative paths (starting with /) and reject protocol-relative URLs (//)
        const isSafeRedirect = redirectTo.startsWith('/') && !redirectTo.startsWith('//');
        if (isSafeRedirect) {
          setLocation(decodeURIComponent(redirectTo));
        } else {
          setLocation("/"); // Fallback to dashboard on unsafe redirect
        }
      } else {
        setLocation("/"); // Explicitly navigate to dashboard
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      });
      trackAuth('login', 'failure');
    },
  });

  const firebaseLoginMutation = useMutation({
    mutationFn: async (idToken: string) => {
      const res = await apiRequest("POST", API_FIREBASE_LOGIN, { idToken });
      return await res.json();
    },
    onSuccess: (user: SelectUser) => {
      queryClient.setQueryData([API_USER], user);
      toast({
        title: "Login successful",
        description: `Welcome, ${user.name}!`,
      });
      trackAuth('login', 'success');

      // Check for a redirect parameter in the URL
      const params = new URLSearchParams(window.location.search);
      const redirectTo = params.get('redirect');

      if (redirectTo) {
        // Only allow relative paths (starting with /) and reject protocol-relative URLs (//)
        const isSafeRedirect = redirectTo.startsWith('/') && !redirectTo.startsWith('//');
        if (isSafeRedirect) {
          setLocation(decodeURIComponent(redirectTo));
        } else {
          setLocation("/"); // Fallback to dashboard on unsafe redirect
        }
      } else {
        setLocation("/"); // Explicitly navigate to dashboard
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Google Login failed",
        description: error.message,
        variant: "destructive",
      });
      trackAuth('login', 'failure');
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (credentials: RegisterData) => {
      const { teamName, name, username, email, password } = credentials;
      const res = await apiRequest("POST", API_REGISTER, {
        name,
        username,
        email,
        password,
        teamName,
      });
      return await res.json();
    },
    onSuccess: (user: SelectUser) => {
      queryClient.setQueryData([API_USER], user);
      toast({
        title: "Registration successful",
        description: `Welcome, ${user.name}! Please check your email to verify your account.`,
      });
      trackAuth('signup', 'success');
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
      trackAuth('signup', 'failure');
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", API_LOGOUT);
    },
    onSuccess: () => {
      queryClient.clear(); // Clear the cache
      toast({
        title: "Logged out",
        description: "You have been successfully logged out.",
      });
      trackAuth('logout', 'success');
      setLocation("/auth"); // Navigate to auth page after logout
    },
    onError: (error: Error) => {
      toast({
        title: "Logout failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const inviteUserMutation = useMutation({
    mutationFn: async (invitation: InsertInvitation) => {
      const res = await apiRequest("POST", API_TEAM_INVITATIONS, invitation);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_TEAM_MEMBERS] });
      toast({
        title: "Invitation sent",
        description: "The user has been invited to the team.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Invitation failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const removeTeamMemberMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await apiRequest("DELETE", API_REMOVE_TEAM_MEMBER(userId));
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_TEAM_MEMBERS] });
      toast({
        title: "Team member removed",
        description: "The user has been removed from the team.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to remove team member",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resendInvitationMutation = useMutation({
    mutationFn: async (invitationId: string) => {
      const res = await apiRequest("POST", `${API_TEAM_INVITATIONS}/${invitationId}/resend`);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Invitation resent",
        description: "The invitation has been resent to the user.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to resend invitation",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const cancelInvitationMutation = useMutation({
    mutationFn: async (invitationId: string) => {
      const res = await apiRequest("DELETE", `${API_TEAM_INVITATIONS}/${invitationId}`);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_TEAM_MEMBERS] });
      toast({
        title: "Invitation canceled",
        description: "The invitation has been canceled.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to cancel invitation",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const userWithTeamId = user && teamMembers?.find(member => member.userId === user.id)
    ? { ...user, teamId: teamMembers.find(member => member.userId === user.id)!.teamId }
    : user;

  return (
    <AuthContext.Provider
      value={{
        user: userWithTeamId ?? null,
        isLoading,
        error,
        teamMembers: teamMembers ?? null,
        loginMutation,
        logoutMutation,
        registerMutation,
        inviteUserMutation,
        removeTeamMemberMutation,
        resendInvitationMutation,
        cancelInvitationMutation,
        firebaseLoginMutation,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
