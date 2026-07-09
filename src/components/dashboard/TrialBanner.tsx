import { useSubscription } from "@/hooks/use-subscription";
import { AlertCircle, ArrowUpCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

export function TrialBanner() {
  const { subscription } = useSubscription();
  const { user } = useAuth();

  if (!subscription || subscription.planId !== 'pro_trial') return null;

  const isOwner = user?.role === 'owner';

  return (
    <div className="mb-8 animate-in slide-in-from-top-4 duration-500">
      <Alert className="rounded-[2rem] border-2 shadow-xl bg-primary/5 backdrop-blur-md border-primary/20 p-6">
        <AlertCircle className="h-5 w-5 text-primary" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
          <div>
            <AlertTitle className="text-lg font-semibold flex items-center gap-2 text-primary">
              Pro Trial Active
            </AlertTitle>
            <AlertDescription className="text-sm font-medium opacity-90">
              You are currently on a Pro trial. Enjoy advanced features like Password-Protected Shares and Analytics. Some features will be hidden when the trial ends unless you upgrade to Pro.
            </AlertDescription>
          </div>
          {isOwner && (
            <Link href="/pricing" className="shrink-0">
              <Button size="lg" className="h-12 px-8 rounded-2xl bg-primary hover:bg-primary/90 text-white font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all whitespace-nowrap">
                <ArrowUpCircle className="mr-2 h-5 w-5" />
                Upgrade Now
              </Button>
            </Link>
          )}
        </div>
      </Alert>
    </div>
  );
}
