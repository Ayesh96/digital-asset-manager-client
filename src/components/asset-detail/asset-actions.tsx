import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, CheckCircle, Send, AlertCircle, FileText, RotateCcw, Clock, MoreHorizontal, MessageSquare, Archive, ShieldCheck } from "lucide-react";
import { Asset, WorkflowStatus } from "@shared/schema";
import { useAuth } from "@/hooks/use-auth";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

type AssetActionsProps = {
  asset: Asset;
  onWorkflowStatusUpdate: (workflowStatus: WorkflowStatus) => void;
  isUpdating: boolean;
};

export function AssetActions({
  asset,
  onWorkflowStatusUpdate,
  isUpdating,
}: AssetActionsProps) {
  const { user } = useAuth();
  const canApproveOrReject = user?.role === "admin" || user?.role === "owner";

  const ActionButton = ({
    onClick,
    isDisabled,
    variant = "default",
    className = "",
    children,
    icon: Icon
  }: {
    onClick: () => void,
    isDisabled: boolean,
    variant?: "default" | "outline" | "secondary" | "destructive" | "ghost",
    className?: string,
    children: React.ReactNode,
    icon: any
  }) => (
    <Button
      onClick={onClick}
      disabled={isDisabled}
      variant={variant}
      className={cn(
        "w-full h-12 rounded-xl font-bold transition-all active:scale-[0.98] shadow-lg text-sm tracking-tight",
        className
      )}
    >
      <Icon className="mr-2.5 h-4 w-4" />
      {children}
    </Button>
  );

  return (
    <div className="group bg-card backdrop-blur-xl rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl relative overflow-hidden">
      {/* DESIGNER FILLER */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-blue-500/15 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
        <div className="absolute top-10 -right-10 w-40 h-40 bg-indigo-400/10 rounded-full blur-[50px] opacity-40" />

        <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_left,white,transparent)]">
          <svg width="100%" height="100%"><defs><pattern id="action-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#action-grid)" /></svg>
        </div>

        <div className="absolute right-6 top-10 flex flex-col items-center gap-8 opacity-15 text-indigo-500/40">
          <ShieldCheck className="w-24 h-24 -rotate-12 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700" />
          <Send className="w-12 h-12 rotate-12 group-hover:-translate-y-4 group-hover:-rotate-12 transition-all duration-1000 delay-75" />
        </div>
      </div>

      <div className="relative z-10 px-5 sm:px-8 pt-6 sm:pt-8 pb-2 flex items-center justify-between">
        <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/50 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" />
          Workflow Actions
        </h3>
      </div>

      <div className="relative z-10 p-5 sm:p-8 space-y-4">
        {/* Draft Actions */}
        {asset.workflowStatus === WorkflowStatus.Draft && (
          <ActionButton
            onClick={() => onWorkflowStatusUpdate(WorkflowStatus.PendingReview)}
            isDisabled={isUpdating}
            icon={Send}
            className="bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 text-white border-0"
          >
            Submit for Review
          </ActionButton>
        )}

        {/* Pending Review Actions (Admin/Owner Only) */}
        {asset.workflowStatus === WorkflowStatus.PendingReview && (
          canApproveOrReject ? (
            <div className="space-y-3">
              <ActionButton
                onClick={() => onWorkflowStatusUpdate(WorkflowStatus.Approved)}
                isDisabled={isUpdating}
                icon={CheckCircle}
                className="bg-emerald-600 hover:bg-emerald-500 shadow-xl shadow-emerald-500/20 text-white border-0"
              >
                Approve Asset
              </ActionButton>
              <div className="flex flex-col gap-3">
                <ActionButton
                  onClick={() => onWorkflowStatusUpdate(WorkflowStatus.Rejected)}
                  isDisabled={isUpdating}
                  variant="outline"
                  icon={AlertCircle}
                  className="border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 shadow-sm"
                >
                  Reject
                </ActionButton>
                <ActionButton
                  onClick={() => onWorkflowStatusUpdate(WorkflowStatus.Draft)}
                  isDisabled={isUpdating}
                  variant="outline"
                  icon={RotateCcw}
                  className="border-slate-200 dark:border-slate-700 text-foreground hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Request Changes
                </ActionButton>
              </div>
            </div>
          ) : (
              <div className="p-5 bg-amber-500/5 rounded-2xl border border-amber-500/20 flex flex-col items-center text-center backdrop-blur-md">
                <div className="w-12 h-12 bg-amber-500/10 rounded-full flex items-center justify-center mb-3">
                  <Clock className="h-6 w-6 text-amber-500 animate-pulse" />
                </div>
                <p className="text-sm font-bold text-amber-500 uppercase tracking-wider">Under Review</p>
                <p className="text-[11px] text-amber-500/70 mt-1 font-bold leading-relaxed px-4">An admin or owner needs to approve this asset.</p>
              </div>
            )
        )}

        {/* Approved Actions */}
        {asset.workflowStatus === WorkflowStatus.Approved && (
          <ActionButton
            onClick={() => onWorkflowStatusUpdate(WorkflowStatus.Completed)}
            isDisabled={isUpdating}
            icon={Check}
            className="bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 text-white border-0"
          >
            Mark as Completed
          </ActionButton>
        )}

        {/* Rejected Actions */}
        {asset.workflowStatus === WorkflowStatus.Rejected && (
          <ActionButton
            onClick={() => onWorkflowStatusUpdate(WorkflowStatus.Draft)}
            isDisabled={isUpdating}
            variant="outline"
            icon={RotateCcw}
            className="border-slate-200 dark:border-slate-800 text-foreground hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Reset to Draft
          </ActionButton>
        )}

        {/* Changes Requested Actions */}
        {asset.workflowStatus === WorkflowStatus.ChangesRequested && (
          <ActionButton
            onClick={() => onWorkflowStatusUpdate(WorkflowStatus.InRevision)}
            isDisabled={isUpdating}
            icon={RotateCcw}
          >
            Start Revision
          </ActionButton>
        )}

        {/* In Revision Actions */}
        {asset.workflowStatus === WorkflowStatus.InRevision && (
          <ActionButton
            onClick={() => onWorkflowStatusUpdate(WorkflowStatus.PendingReview)}
            isDisabled={isUpdating}
            icon={Send}
            className="bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 text-white border-0"
          >
            Submit Revised Version
          </ActionButton>
        )}

        {/* Completed Actions */}
        {asset.workflowStatus === WorkflowStatus.Completed && (
          <ActionButton
            onClick={() => onWorkflowStatusUpdate(WorkflowStatus.Archived)}
            isDisabled={isUpdating}
            variant="outline"
            icon={Archive}
            className="text-muted-foreground"
          >
            Move to Archive
          </ActionButton>
        )}

        {/* Archived Actions */}
        {asset.workflowStatus === WorkflowStatus.Archived && (
          <ActionButton
            onClick={() => onWorkflowStatusUpdate(WorkflowStatus.Draft)}
            isDisabled={isUpdating}
            variant="outline"
            icon={RotateCcw}
          >
            Restore Asset
          </ActionButton>
        )}

        <div className="pt-2 border-t border-slate-200/50 dark:border-slate-800/50">
          <p className="text-[10px] text-center font-bold uppercase tracking-widest text-muted-foreground/30">
            Current Role: <span className="text-primary font-bold">{user?.role}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
