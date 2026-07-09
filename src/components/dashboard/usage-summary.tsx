import { useSubscription } from "@/hooks/use-subscription";
import { Progress } from "@/components/ui/progress";
import { HardDrive, Link as LinkIcon, Users, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function UsageSummary({ className }: { className?: string }) {
  const { usage, subscription, getUsagePercentage } = useSubscription();

  if (!usage || !subscription) return null;

  const currentPlan = subscription.plan;

  const metrics = [
    { key: 'storageUsedBytes', label: 'Storage', icon: HardDrive, color: 'text-blue-500' },
    { key: 'assetsCount', label: 'Assets', icon: LinkIcon, color: 'text-purple-500' },
    { key: 'teamMembersCount', label: 'Team', icon: Users, color: 'text-green-500' },
    { key: 'shareLinksCount', label: 'Shares', icon: Share2, color: 'text-cyan-500' },
  ] as const;

  return (
    <div className={cn("space-y-4 p-5 rounded-[1.5rem] border border-slate-200 dark:border-slate-800 bg-card shadow-sm backdrop-blur-md", className)}>
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Plan Usage</h3>
        <span className="text-sm font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase">
          {subscription.planId}
        </span>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          const percentage = getUsagePercentage(metric.key as any);
          const isWarning = percentage > 80;
          const isDanger = percentage >= 100;

          return (
            <div key={metric.key} className="space-y-1.5 focus-within:ring-1 ring-primary p-1 rounded-md transition-all">
              <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider">
                <div className="flex items-center gap-1.5 min-w-0 pr-2">
                  <Icon className={cn("h-3 w-3 shrink-0", metric.color)} />
                  <span className="text-muted-foreground truncate">{metric.label}</span>
                </div>
                <span className={cn(
                  isDanger ? "text-rose-500" : isWarning ? "text-amber-500" : "text-foreground"
                )}>
                  {percentage}%
                </span>
              </div>
              <Progress 
                value={percentage} 
                className={cn(
                  "h-1 bg-muted/50",
                  isDanger ? "[&>div]:bg-red-500" : isWarning ? "[&>div]:bg-orange-500" : ""
                )} 
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
