import { useSubscription } from "@/hooks/use-subscription";
import { AlertCircle, ArrowUpCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";

export function SubscriptionLimitBanner() {
  const { usage, subscription, isOverLimit } = useSubscription();
  const { user } = useAuth();

  if (!usage || !subscription) return null;

  const isOwner = user?.role === 'owner';
  const metrics: (keyof typeof usage)[] = ['assetsCount', 'storageUsedBytes', 'teamMembersCount'];
  
  const overLimitMetric = metrics.find(metric => isOverLimit(metric as any));

  if (!overLimitMetric) return null;

  return (
    <div className="mb-8 animate-in slide-in-from-top-4 duration-500">
      <Alert variant="destructive" className="rounded-[2rem] border-2 shadow-xl bg-destructive/5 backdrop-blur-md border-destructive/20 p-6">
        <AlertCircle className="h-5 w-5" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
          <div>
            <AlertTitle className="text-lg font-semibold flex items-center gap-2">
              Action Required: Plan Limit Exceeded
            </AlertTitle>
            <AlertDescription className="text-sm font-medium opacity-90">
              Your team has reached the limit for <strong>{overLimitMetric.replace(/([A-Z])/g, ' $1').toLowerCase()}</strong>. 
              {subscription.planId === 'free' 
                ? " Upgrade your plan to continue adding resources." 
                : subscription.planId === 'pro_trial'
                  ? " Upgrade to Pro for more storage and resources."
                  : " Please upgrade your subscription to a higher tier."}
            </AlertDescription>
          </div>
          {isOwner && (
            <Link href="/pricing" className="shrink-0">
              <Button size="lg" className="h-12 px-8 rounded-2xl bg-destructive hover:bg-destructive/90 text-white font-bold shadow-lg shadow-destructive/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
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
