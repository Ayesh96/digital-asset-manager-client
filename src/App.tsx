import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ErrorBoundary } from "@/components/error-boundary";
import { AuthProvider } from "./hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";
import NotFound from "@/components/not-found/not-found-page"; // Updated import
import AuthPage from "@/pages/auth-page";
import Dashboard from "@/pages/dashboard";
import Upload from "@/pages/upload";
import Analytics from "@/pages/analytics";
import AssetDetail from "@/pages/asset-detail";
import TeamPage from "@/pages/team";
import SetPasswordPage from "@/pages/set-password-page";
import ProfilePage from "@/pages/profile-page";
import IntegrationsPage from "@/pages/integrations";
import OAuthCallbackPage from "@/pages/oauth-callback"; // Import OAuthCallbackPage
import ShareManagement from "@/pages/settings/share-management";
import WorkspaceSettingsPage from "@/pages/settings/workspace-settings";
import PublicShareView from "@/pages/public/share-view";
import BillingPage from "@/pages/billing";
import PricingPage from "@/pages/pricing";
import VerifyEmailPage from "@/pages/verify-email-page";
import DeltaJobsTest from "@/pages/delta-jobs-test";
import { CurrentFolderProvider } from "./hooks/use-current-folder";
import { ThemeProvider } from "./components/theme-provider";
import { CookieConsent } from "./components/common/cookie-consent";

import { useFirebaseTracking } from "./hooks/use-firebase-tracking";
import { useClarityTracking } from "./hooks/use-clarity-tracking";
import { useWebsocket } from "./hooks/use-websocket";

function Router() {
  useFirebaseTracking();
  useClarityTracking();
  useWebsocket();
  return (
    <Switch>
      <ProtectedRoute path="/" component={() => <Dashboard />} />
      <ProtectedRoute path="/folder/:folderId" component={() => <Dashboard />} />
      <ProtectedRoute path="/upload" component={() => <Upload />} />
      <ProtectedRoute path="/analytics" component={() => <Analytics />} allowedRoles={['owner']} />
      <ProtectedRoute path="/assets/:id" component={() => <AssetDetail />} />
      <ProtectedRoute path="/team" component={() => <TeamPage />} />
      <ProtectedRoute path="/profile" component={() => <ProfilePage />} />
      <ProtectedRoute path="/settings/integrations" component={() => <IntegrationsPage />} />
      <ProtectedRoute path="/settings/sharing" component={() => <ShareManagement />} />
      <ProtectedRoute path="/settings/workspace" component={() => <WorkspaceSettingsPage />} allowedRoles={['owner']} />
      <ProtectedRoute path="/billing" component={() => <BillingPage />} />
      <ProtectedRoute path="/delta-jobs-test" component={() => <DeltaJobsTest />} />
      <Route path="/pricing" component={() => <PricingPage />} />
      <Route path="/auth" component={() => <AuthPage />} />
      <Route path="/set-password" component={() => <SetPasswordPage />} />
      <Route path="/verify-email" component={() => <VerifyEmailPage />} />
      <Route path="/oauth/callback" component={() => <OAuthCallbackPage />} />
      <Route path="/share-public/:token" component={() => <PublicShareView />} />
      <Route component={() => <NotFound />} />
    </Switch>
  );
}

import { SubscriptionProvider } from "./hooks/use-subscription";

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SubscriptionProvider>
            <TooltipProvider>
              <CurrentFolderProvider>
                <ErrorBoundary>
                  <Toaster />
                  <Router />
                  <CookieConsent />
                </ErrorBoundary>
              </CurrentFolderProvider>
            </TooltipProvider>
          </SubscriptionProvider>
        </AuthProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;