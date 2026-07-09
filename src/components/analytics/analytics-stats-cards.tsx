import { Card, CardContent } from "@/components/ui/card";
import {
  TrendingUp,
  CheckCircle,
  Clock,
  FolderOpen,
  ArrowUp,
  ArrowDown,
} from "lucide-react";

type AnalyticsStatsCardsProps = {
  stats: any;
  trends: any[];
  reviewPerformance: any;
  commentStats: any;
};

export function AnalyticsStatsCards({
  stats,
  trends,
  reviewPerformance,
  commentStats,
}: AnalyticsStatsCardsProps) {
  // Calculate weekly growth from trends (last 7 days vs previous 7 days)
  const currentWeek = trends?.slice(-7).reduce((sum, day) => sum + day.count, 0) || 0;
  const previousWeek = trends?.slice(-14, -7).reduce((sum, day) => sum + day.count, 0) || 0;

  const weeklyGrowth = previousWeek > 0
    ? ((currentWeek - previousWeek) / previousWeek) * 100
    : (currentWeek > 0 ? 100 : 0);

  const approvalRate = stats?.totalAssets > 0
    ? (stats.approvedAssets / stats.totalAssets) * 100
    : 0;

  const approvalLastMonth = stats?.approvedLastMonth || 0;
  const approvalPreviousMonth = stats?.approvedPreviousMonth || 0;
  const approvalGrowth = approvalPreviousMonth > 0
    ? ((approvalLastMonth - approvalPreviousMonth) / approvalPreviousMonth) * 100
    : (approvalLastMonth > 0 ? 100 : 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <Card className="group bg-card rounded-[2rem] border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative border h-full">
        <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full border-b border-primary/20">
          <div className="absolute -left-10 -top-10 w-40 h-40 bg-primary/20 rounded-full blur-[100px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
          <div className="absolute top-0 right-0 h-full w-full opacity-[0.02] [mask-image:linear-gradient(to_bottom,white,transparent)]">
            <svg width="100%" height="100%"><defs><pattern id="stats-grid-1" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#stats-grid-1)" /></svg>
          </div>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center text-primary opacity-[0.08] pointer-events-none">
            <TrendingUp className="w-32 h-32 -rotate-12 group-hover:-translate-y-2 group-hover:rotate-0 transition-all duration-1000" />
          </div>
        </div>
        <CardContent className="p-6 relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Assets This Week
              </p>
              <p className="text-2xl font-bold text-foreground">
                {currentWeek}
              </p>
            </div>
            <div className="h-8 w-8 bg-primary/10 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-primary" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            {weeklyGrowth >= 0 ? (
              <span className="text-emerald-500 flex items-center font-bold">
                <ArrowUp className="mr-1 h-3 w-3" />
                {weeklyGrowth.toFixed(1)}%
              </span>
            ) : (
                <span className="text-rose-500 flex items-center font-bold">
                <ArrowDown className="mr-1 h-3 w-3" />
                {Math.abs(weeklyGrowth).toFixed(1)}%
              </span>
            )}
            <span className="text-muted-foreground/60 ml-2 font-medium">from last week</span>
          </div>
        </CardContent>
      </Card>

      <Card className="group bg-card rounded-[2rem] border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative border h-full">
        <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full border-b border-green-500/20">
          <div className="absolute -left-10 -top-10 w-40 h-40 bg-green-500/20 rounded-full blur-[100px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
          <div className="absolute top-0 right-0 h-full w-full opacity-[0.02] [mask-image:linear-gradient(to_bottom,white,transparent)]">
            <svg width="100%" height="100%"><defs><pattern id="stats-grid-2" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#stats-grid-2)" /></svg>
          </div>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center text-green-500 opacity-[0.08] pointer-events-none">
            <CheckCircle className="w-32 h-32 rotate-12 group-hover:scale-110 transition-all duration-700 delay-75" />
          </div>
        </div>
        <CardContent className="p-6 relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Approval Rate</p>
              <p className="text-2xl font-bold text-foreground">
                {approvalRate.toFixed(0)}%
              </p>
            </div>
            <div className="h-8 w-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            {approvalGrowth >= 0 ? (
              <span className="text-emerald-500 flex items-center font-bold">
                <ArrowUp className="mr-1 h-3 w-3" />
                {approvalGrowth.toFixed(1)}%
              </span>
            ) : (
                <span className="text-rose-500 flex items-center font-bold">
                <ArrowDown className="mr-1 h-3 w-3" />
                {Math.abs(approvalGrowth).toFixed(1)}%
              </span>
            )}
            <span className="text-muted-foreground/60 ml-2 font-medium">from last month</span>
          </div>
        </CardContent>
      </Card>

      <Card className="group bg-card rounded-[2rem] border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative border h-full">
        <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full border-b border-orange-500/20">
          <div className="absolute -left-10 -top-10 w-40 h-40 bg-orange-500/20 rounded-full blur-[100px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
          <div className="absolute top-0 right-0 h-full w-full opacity-[0.02] [mask-image:linear-gradient(to_bottom,white,transparent)]">
            <svg width="100%" height="100%"><defs><pattern id="stats-grid-3" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#stats-grid-3)" /></svg>
          </div>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center text-orange-500 opacity-[0.08] pointer-events-none">
            <Clock className="w-32 h-32 -rotate-12 group-hover:rotate-12 transition-all duration-1000" />
          </div>
        </div>
        <CardContent className="p-6 relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Avg Review Time
              </p>
              <p className="text-2xl font-bold text-foreground">
                {reviewPerformance?.avgReviewTime
                  ? reviewPerformance.avgReviewTime < 3600
                    ? `${(reviewPerformance.avgReviewTime / 60).toFixed(0)} mins`
                    : reviewPerformance.avgReviewTime < 86400
                      ? `${(reviewPerformance.avgReviewTime / 3600).toFixed(1)} hours`
                      : `${(reviewPerformance.avgReviewTime / 86400).toFixed(1)} days`
                  : "N/A"}
              </p>
            </div>
            <div className="h-8 w-8 bg-orange-500/10 rounded-lg flex items-center justify-center">
              <Clock className="h-4 w-4 text-orange-500" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-muted-foreground/60 font-bold uppercase tracking-wider text-[10px]">
              Based on historical data
            </span>
          </div>
        </CardContent>
      </Card>

      <Card className="group bg-card rounded-[2rem] border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative border h-full">
        <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full border-b border-blue-500/20">
          <div className="absolute -left-10 -top-10 w-40 h-40 bg-blue-500/20 rounded-full blur-[100px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
          <div className="absolute top-0 right-0 h-full w-full opacity-[0.02] [mask-image:linear-gradient(to_bottom,white,transparent)]">
            <svg width="100%" height="100%"><defs><pattern id="stats-grid-4" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#stats-grid-4)" /></svg>
          </div>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center text-blue-500 opacity-[0.08] pointer-events-none">
            <FolderOpen className="w-32 h-32 rotate-12 group-hover:-translate-y-2 group-hover:rotate-0 transition-all duration-700 delay-75" />
          </div>
        </div>
        <CardContent className="p-6 relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Assets</p>
              <p className="text-2xl font-bold text-foreground">
                {stats?.totalAssets || 0}
              </p>
            </div>
            <div className="h-8 w-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
              <FolderOpen className="h-4 w-4 text-blue-500" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-amber-500 flex items-center font-bold">
              <Clock className="mr-1 h-3 w-3" />
              {stats?.pendingReviewAssets || 0}
            </span>
            <span className="text-muted-foreground/60 ml-2 font-medium">pending review</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
