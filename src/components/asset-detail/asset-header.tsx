import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Share, Download, ExternalLink, Check, Edit, AlertCircle, Send, CheckCircle, FileText, MoreVertical, Trash2, Clock, Archive, Info, X } from "lucide-react";
import { Asset, AssetVersion, WorkflowStatus } from "@shared/schema";
import { getCompleteURL, cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { AssetActions } from "../assets/asset-actions";

type AssetHeaderProps = {
  asset: Asset;
  version?: AssetVersion & { uploader?: { username: string } };
  onDelete: () => void;
  canDelete?: boolean;
};

export function AssetHeader({ asset, version, onDelete, canDelete }: AssetHeaderProps) {
  const { toast } = useToast();

  const getWorkflowStatusDetails = (ws: WorkflowStatus) => {
    switch (ws) {
      case WorkflowStatus.Draft:
        return { color: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700", icon: FileText, label: "Draft" };
      case WorkflowStatus.PendingReview:
        return { color: "bg-warning/10 text-warning border-warning/20", icon: Clock, label: "Awaiting Review" };
      case WorkflowStatus.Approved:
        return { color: "bg-success/10 text-success border-success/20", icon: CheckCircle, label: "Approved" };
      case WorkflowStatus.Rejected:
        return { color: "bg-destructive/10 text-destructive border-destructive/20", icon: X, label: "Rejected" };
      case WorkflowStatus.Completed:
        return { color: "bg-primary/10 text-primary border-primary/20", icon: Check, label: "Completed" };
      case WorkflowStatus.ChangesRequested:
        return { color: "bg-warning/10 text-warning border-warning/20", icon: Edit, label: "Changes Requested" };
      case WorkflowStatus.InRevision:
        return { color: "bg-purple-500/10 text-purple-500 border-purple-500/20", icon: Edit, label: "In Revision" };
      case WorkflowStatus.Archived:
        return { color: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700", icon: Archive, label: "Archived" };
      default:
        return { color: "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700", icon: Info, label: ws };
    }
  };

  const status = getWorkflowStatusDetails(asset.workflowStatus);
  const StatusIcon = status.icon;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <h1 className="text-xl sm:text-2xl font-medium text-foreground tracking-tight break-words mt-1 sm:mt-0">{asset.title}</h1>
        <Badge variant="outline" className={cn("rounded-full px-2 sm:px-3 py-0.5 sm:py-1 text-xs sm:text-sm font-semibold border shadow-sm whitespace-nowrap", status.color)}>
          <StatusIcon className="mr-1.5 h-3 w-3 sm:h-3.5 sm:w-3.5" />
          {status.label}
        </Badge>
      </div>

      {version && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60 mt-1">
          <span className="text-primary font-bold">Version {version.version}</span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
          <span className="text-muted-foreground/40 sm:hidden">|</span>
          <span>By {version.uploader?.username || 'System'}</span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
          <span className="text-muted-foreground/40 sm:hidden">|</span>
          <span>{new Date(version.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
        </div>
      )}
    </div>
  );
}
