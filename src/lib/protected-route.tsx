import { LoadingScreen } from "@/components/common/loading-screen";
import { useAuth } from "@/hooks/use-auth";
import { Redirect, Route } from "wouter";

export function ProtectedRoute({
  path,
  component: Component,
  allowedRoles, // New prop
}: {
  path: string;
  component: () => React.JSX.Element;
  allowedRoles?: string[]; // New prop type
}) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <Route path={path}>
        <LoadingScreen />
      </Route>
    );
  }

  if (!user) {
    return (
      <Route path={path}>
        <Redirect to="/auth" />
      </Route>
    );
  }

  // Check if user needs to set password (has placeholder password)
  if (user.needsPasswordReset && path !== "/set-password") {
    return (
      <Route path={path}>
        <Redirect to="/set-password" />
      </Route>
    );
  }

  // Role-based access control
  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <Route path={path}>
        <Redirect to="/" /> {/* Redirect to dashboard or unauthorized page */}
      </Route>
    );
  }

  return <Component />
}

