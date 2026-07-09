import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { WorkflowStatus } from "@shared/schema";
import { TrendingUp, AlertTriangle, Repeat, ArrowRight } from "lucide-react";

interface WorkflowAnalyticsData {
  rejectionRate: number;
  averageRevisions: number;
  resolutionTimeByStatus: Record<string, number>;
  statusTransitionPatterns: Array<{
    from: string;
    to: string;
    count: number;
    avgTime: number;
  }>;
}

interface WorkflowAnalyticsChartProps {
  data: WorkflowAnalyticsData;
}

export function WorkflowAnalyticsChart({ data }: WorkflowAnalyticsChartProps) {
  if (!data) {
    return (
      <Card className="rounded-[2.5rem] border-slate-100 dark:border-slate-800 shadow-sm">
        <CardContent className="p-6 text-center text-muted-foreground">
          No workflow analytics data available
        </CardContent>
      </Card>
    );
  }

  // Get status color classes based on status
  const getStatusColorClass = (status: string): string => {
    switch (status) {
      case WorkflowStatus.Draft:
        return 'bg-slate-500/10 text-slate-500';
      case WorkflowStatus.PendingReview:
        return 'bg-orange-500/10 text-orange-500';
      case WorkflowStatus.Approved:
        return 'bg-emerald-500/10 text-emerald-500';
      case WorkflowStatus.Rejected:
        return 'bg-rose-500/10 text-rose-500';
      case WorkflowStatus.Completed:
        return 'bg-blue-500/10 text-blue-500';
      case WorkflowStatus.ChangesRequested:
        return 'bg-amber-500/10 text-amber-500';
      case WorkflowStatus.InRevision:
        return 'bg-purple-500/10 text-purple-500';
      case WorkflowStatus.Archived:
        return 'bg-slate-400/20 text-slate-400';
      default:
        return 'bg-secondary text-secondary-foreground';
    }
  };

  // Format status names for display
  const formatStatusName = (status: string): string => {
    switch (status) {
      case WorkflowStatus.Draft:
        return 'Draft';
      case WorkflowStatus.PendingReview:
        return 'Pending Review';
      case WorkflowStatus.Approved:
        return 'Approved';
      case WorkflowStatus.Rejected:
        return 'Rejected';
      case WorkflowStatus.Completed:
        return 'Completed';
      case WorkflowStatus.ChangesRequested:
        return 'Changes Requested';
      case WorkflowStatus.InRevision:
        return 'In Revision';
      case WorkflowStatus.Archived:
        return 'Archived';
      default:
        return status;
    }
  };

  return (
    <Card className="group bg-card rounded-[2.5rem] border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative border flex flex-col h-full">
      {/* DESIGNER FILLER */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-green-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
        <div className="absolute top-0 left-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
          <svg width="100%" height="100%"><defs><pattern id="workflow-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#workflow-grid)" /></svg>
        </div>
        <div className="absolute right-8 top-8 flex items-center gap-12 text-green-500 opacity-[0.10] hidden sm:flex pointer-events-none">
          <TrendingUp className="w-48 h-48 -rotate-12 group-hover:-translate-y-4 group-hover:rotate-0 transition-all duration-1000" />
        </div>
      </div>
      <div className="relative z-10 flex flex-col h-full p-2 sm:p-4">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Workflow Analytics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
                <h3 className="font-bold text-sm text-foreground">Rejection Rate</h3>
            </div>
              <p className="text-2xl font-black text-foreground">{data.rejectionRate ? data.rejectionRate.toFixed(1) : '0'}%</p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">of all assets</p>
          </div>

            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-2 mb-2">
              <Repeat className="h-4 w-4 text-blue-500" />
                <h3 className="font-bold text-sm text-foreground">Avg. Revisions</h3>
            </div>
              <p className="text-2xl font-black text-foreground">{data.averageRevisions ? data.averageRevisions.toFixed(2) : '0'}</p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">per asset</p>
          </div>

            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-900/50">
            <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="h-4 w-4 text-emerald-500" />
                <h3 className="font-bold text-sm text-foreground">Avg. Resolution</h3>
            </div>
              <p className="text-2xl font-black text-foreground">
              {data.resolutionTimeByStatus ? Object.values(data.resolutionTimeByStatus).length > 0
                ? Math.max(...Object.values(data.resolutionTimeByStatus)).toFixed(1)
                : '0' : '0'} hrs
            </p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">by status</p>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="font-medium mb-2">Status Transition Patterns</h3>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {data.statusTransitionPatterns ? data.statusTransitionPatterns.length > 0 ? (
              data.statusTransitionPatterns.map((transition, index) => (
                <div key={index} className="flex items-center justify-between p-3 border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 rounded-xl transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80">
                  <div className="flex items-center gap-2">
                    <Badge className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-tight shadow-sm ${getStatusColorClass(transition.from)}`}>
                      {formatStatusName(transition.from)}
                    </Badge>
                    <ArrowRight className="h-3 w-3 text-muted-foreground" />
                    <Badge className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-tight shadow-sm ${getStatusColorClass(transition.to)}`}>
                      {formatStatusName(transition.to)}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold text-foreground">{transition.count} <span className="font-medium text-muted-foreground font-sans">transitions</span></div>
                    <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-wide">{transition.avgTime.toFixed(1)} hrs avg</div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-muted-foreground text-sm">No transition patterns recorded</p>
            ) : (
              <p className="text-muted-foreground text-sm">No transition patterns recorded</p>
            )}
          </div>
        </div>
      </CardContent>
      </div>
    </Card>
  );
}