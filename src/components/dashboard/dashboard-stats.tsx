import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, Clock, CheckCircle, AlertCircle, ArrowUpRight, Zap, Play, Box } from "lucide-react";
import { api } from "@/lib/api";
import { API_ANALYTICS_STATS } from "@/globals/constants/endpoints";
import { cn } from "@/lib/utils";

type Stats = {
  totalAssets: number;
  draftAssets: number;
  pendingReviewAssets: number;
  approvedAssets: number;
  rejectedAssets: number;
  completedAssets: number;
};

export function DashboardStats() {
  const { data: stats, isLoading } = useQuery<Stats>({
    queryKey: [API_ANALYTICS_STATS],
    queryFn: api.getStats,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-40 bg-muted/50 animate-pulse rounded-[2rem] border border-dashed border-muted" />
        ))}
      </div>
    );
  }

  const approvalRate = stats?.totalAssets ? Math.round((stats.approvedAssets / stats.totalAssets) * 100) : 0;
  const inWorkflow = (stats?.pendingReviewAssets || 0) + (stats?.draftAssets || 0) + (stats?.rejectedAssets || 0);

  return (
    <div id="dashboard-summary-stats" className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 mb-8 mt-1">
      {/* 1. Main Vibe Card (Primary Metric) */}
      <div className="lg:col-span-4 xl:col-span-3">
        <div className="group relative h-full bg-slate-900 dark:bg-card backdrop-blur-3xl rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-6 text-white dark:text-foreground overflow-hidden shadow-2xl transition-all hover:scale-[1.02] border border-slate-200 dark:border-primary/50">
          <div className="absolute -top-6 -right-6 opacity-[0.08] group-hover:scale-110 transition-transform duration-700 pointer-events-none">
            <Zap className="w-32 h-32 text-primary" />
          </div>

          <div className="relative z-10 flex flex-col h-full justify-between gap-2">
            <div>
              <p className="text-[10px] xl:text-xs uppercase font-black text-muted-foreground/60 mb-1 tracking-[0.15em]">Portfolio Health</p>
              <div className="flex items-center gap-3">
                <h3 className="text-4xl sm:text-5xl font-black tracking-tighter leading-none">{approvalRate}%</h3>
                <div className="flex flex-col">
                  <span className="text-emerald-500 text-[10px] xl:text-xs font-black uppercase tracking-widest flex items-center gap-0.5">
                    <ArrowUpRight className="w-3 h-3" />
                    +4.2%
                  </span>
                  <span className="text-muted-foreground/40 text-[8px] xl:text-[10px] font-bold uppercase tracking-widest leading-none">Global</span>
                </div>
              </div>
            </div>

            <div className="flex items-end justify-between">
              <div className="space-y-0">
                <p className="text-[10px] xl:text-xs uppercase font-bold text-muted-foreground/40 tracking-wider">Pipeline</p>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                  <p className="text-xl font-black tracking-tight leading-none">{stats?.totalAssets || 0}</p>
                </div>
              </div>
              <div className="relative w-10 h-10 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  <circle
                    className="stroke-slate-100 dark:stroke-slate-800 fill-none"
                    strokeWidth="4"
                    cx="18" cy="18" r="15.9155"
                  />
                  <circle
                    className="stroke-primary fill-none transition-all duration-1000 ease-out"
                    strokeWidth="4"
                    strokeDasharray={`${approvalRate}, 100`}
                    strokeLinecap="round"
                    cx="18" cy="18" r="15.9155"
                  />
                </svg>
                <span className="absolute text-[9px] xl:text-[11px] font-black text-primary">{approvalRate}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Workflow Stack (Visual Progress) */}
      <div className="lg:col-span-8 xl:col-span-9">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 h-full">
          {/* Active Work Card */}
          <div className="bg-white dark:bg-card backdrop-blur-xl border border-slate-200 dark:border-amber-500/30 rounded-[2.5rem] p-5 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex flex-col justify-between group overflow-hidden relative">
            <div className="absolute -top-10 -right-10 opacity-[0.03] dark:opacity-[0.05] group-hover:scale-110 transition-transform duration-700 pointer-events-none group-hover:opacity-10">
              <Clock className="w-24 h-24 text-amber-500" />
            </div>

            <div className="relative z-10 flex flex-col h-full justify-between">
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 bg-amber-500/10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110">
                  <Clock className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-2xl sm:text-3xl font-black tracking-tighter text-foreground leading-none">{stats?.pendingReviewAssets || 0}</p>
              </div>
              <div className="mt-2">
                <h4 className="text-[10px] sm:text-xs xl:text-sm uppercase font-black text-muted-foreground/60 mb-0 tracking-wider">Reviewing</h4>
                <p className="text-xs xl:text-sm font-bold text-foreground leading-tight truncate">Feedback Loop</p>
              </div>
            </div>
          </div>

          {/* Drafts Card */}
          <div className="bg-white dark:bg-card backdrop-blur-xl border border-slate-200 dark:border-slate-500/30 rounded-[2.5rem] p-5 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex flex-col justify-between group overflow-hidden relative">
            <div className="absolute -top-10 -right-10 opacity-[0.03] dark:opacity-[0.05] group-hover:scale-110 transition-transform duration-700 pointer-events-none group-hover:opacity-10">
              <FileText className="w-24 h-24 text-slate-500" />
            </div>

            <div className="relative z-10 flex flex-col h-full justify-between">
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 bg-slate-500/10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110">
                  <FileText className="w-4 h-4 text-slate-500" />
                </div>
                <p className="text-2xl sm:text-3xl font-black tracking-tighter text-foreground leading-none">{stats?.draftAssets || 0}</p>
              </div>
              <div className="mt-2">
                <h4 className="text-[10px] sm:text-xs xl:text-sm uppercase font-black text-muted-foreground/60 mb-0 tracking-wider">Pipeline</h4>
                <p className="text-xs xl:text-sm font-bold text-foreground leading-tight truncate">Concepts</p>
              </div>
            </div>
          </div>

          {/* Blocked/Rejected Card */}
          <div className="bg-white dark:bg-card backdrop-blur-xl border border-slate-200 dark:border-rose-500/30 rounded-[2.5rem] p-5 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex flex-col justify-between group overflow-hidden relative">
            <div className="absolute -top-10 -right-10 opacity-[0.03] dark:opacity-[0.05] group-hover:scale-110 transition-transform duration-700 pointer-events-none group-hover:opacity-10">
              <AlertCircle className="w-24 h-24 text-rose-500" />
            </div>

            <div className="relative z-10 flex flex-col h-full justify-between">
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 bg-rose-500/10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110">
                  <AlertCircle className="w-4 h-4 text-rose-500" />
                </div>
                <p className="text-2xl sm:text-3xl font-black tracking-tighter text-foreground leading-none">{stats?.rejectedAssets || 0}</p>
              </div>
              <div className="mt-2">
                <h4 className="text-[10px] sm:text-xs xl:text-sm uppercase font-black text-muted-foreground/60 mb-0 tracking-wider">Revisions</h4>
                <p className="text-xs xl:text-sm font-bold text-foreground leading-tight truncate">Blocked</p>
              </div>
            </div>
          </div>

          {/* Finalized Card */}
          <div className="bg-emerald-500/10 dark:bg-card backdrop-blur-xl border border-emerald-500/20 dark:border-emerald-500/40 rounded-[2.5rem] p-5 shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all flex flex-col justify-between group overflow-hidden relative">
            <div className="absolute -top-10 -right-10 opacity-[0.03] dark:opacity-[0.05] group-hover:scale-110 transition-transform duration-700 pointer-events-none group-hover:opacity-10">
              <CheckCircle className="w-24 h-24 text-emerald-500" />
            </div>

            <div className="relative z-10 flex flex-col h-full justify-between">
              <div className="flex justify-between items-start">
                <div className="w-8 h-8 bg-emerald-500 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 shadow-lg shadow-emerald-500/20">
                  <CheckCircle className="w-4 h-4 text-white" />
                </div>
                <p className="text-2xl sm:text-3xl font-black tracking-tighter text-emerald-600 dark:text-emerald-400 leading-none">{stats?.completedAssets || 0}</p>
              </div>
              <div className="mt-2">
                <h4 className="text-[10px] sm:text-xs xl:text-sm uppercase font-black text-emerald-600/60 dark:text-emerald-400/60 mb-0 tracking-wider">Finalized</h4>
                <p className="text-xs xl:text-sm font-bold text-emerald-500 leading-tight truncate">Production</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}