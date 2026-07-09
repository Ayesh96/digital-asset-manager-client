import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Asset, AssetVersion, WorkflowStatus } from "@shared/schema";
import { motion } from "framer-motion";
import {
    AlignLeft,
    Calendar,
    ChevronRight,
    Clock,
    HardDrive,
    Image as ImageIcon,
    Layers,
    RotateCcw,
    ShieldCheck,
    ThumbsUp,
    Type,
    X,
    FileText,
    CheckCircle,
    Check,
    Edit,
    Archive,
    Info
} from "lucide-react";

interface PublicShareSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    asset?: Asset;
    assetVersion?: AssetVersion;
    workflowStatus: WorkflowStatus | null;
    enableReview?: boolean;
    onUpdateStatus: (status: WorkflowStatus) => void;
}

export function PublicShareSidebar({
    isOpen,
    onClose,
    asset,
    assetVersion,
    workflowStatus,
    enableReview,
    onUpdateStatus
}: PublicShareSidebarProps) {

    const getWorkflowStatusDetails = (ws: WorkflowStatus) => {
        switch (ws) {
            case WorkflowStatus.Draft:
                return { color: " text-foreground", icon: FileText, label: "Draft" };
            case WorkflowStatus.PendingReview:
                return { color: " text-warning", icon: Clock, label: "Awaiting Review" };
            case WorkflowStatus.Approved:
                return { color: " text-success", icon: CheckCircle, label: "Approved" };
            case WorkflowStatus.Rejected:
                return { color: " text-destructive", icon: X, label: "Rejected" };
            case WorkflowStatus.Completed:
                return { color: " text-blue-500", icon: Check, label: "Completed" };
            case WorkflowStatus.ChangesRequested:
                return { color: " text-amber-500", icon: Edit, label: "Changes Requested" };
            case WorkflowStatus.InRevision:
                return { color: " text-purple-500", icon: Edit, label: "In Revision" };
            case WorkflowStatus.Archived:
                return { color: " text-muted-foreground", icon: Archive, label: "Archived" };
            default:
                return { color: " text-foreground", icon: Info, label: ws };
        }
    };

    const statusInfo = workflowStatus ? getWorkflowStatusDetails(workflowStatus) : null;

    return (
        <motion.aside
            initial={{ x: 384, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 384, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="lg:w-80 w-full lg:border-l bg-card lg:shadow-lg z-40 flex flex-col shrink-0"
        >
            <div className="p-6 border-b flex items-center justify-between">
                <h2 className="font-semibold text-foreground tracking-tight flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    Review Tools
                </h2>
                <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full" onClick={onClose}>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>

            <ScrollArea className="flex-1">
                <div className="p-6 space-y-8">
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-foreground">Asset Information</h3>
                        <div className="bg-muted/30 rounded-lg p-4 border space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-card rounded-md flex items-center justify-center shadow-sm">
                                    <Type className="w-4 h-4 text-primary" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs uppercase font-bold text-muted-foreground">Title</span>
                                    <span className="text-sm text-foreground">{asset?.title}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-card rounded-md flex items-center justify-center shadow-sm">
                                    <AlignLeft className="w-4 h-4 text-primary" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs uppercase font-bold text-muted-foreground">Description</span>
                                    <span className="text-sm text-foreground">{asset?.description || "No description provided"}</span>
                                </div>
                            </div>
                            {statusInfo && (
                                <div className="flex items-center gap-3">
                                    <div className="w-9 h-9 bg-card rounded-md flex items-center justify-center shadow-sm">
                                        <ShieldCheck className="w-4 h-4 text-primary" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-xs uppercase font-bold text-muted-foreground">Status</span>
                                        <span className={cn("text-sm", statusInfo.color)}>{statusInfo.label}</span>
                                    </div>
                                </div>
                            )}
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-card rounded-md flex items-center justify-center shadow-sm">
                                    <ImageIcon className="w-4 h-4 text-primary" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs uppercase font-bold text-muted-foreground">Type</span>
                                    <span className="text-sm text-foreground">{assetVersion?.mimeType?.split("/")[1]?.toUpperCase() || '-'}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-card rounded-md flex items-center justify-center shadow-sm">
                                    <HardDrive className="w-4 h-4 text-primary" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs uppercase font-bold text-muted-foreground">Size</span>
                                    <span className="text-sm text-foreground">{assetVersion?.fileSize ? (Math.round(assetVersion?.fileSize) / 1024 / 1024).toFixed(2) + ' MB' : '-'}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-card rounded-md flex items-center justify-center shadow-sm">
                                    <Calendar className="w-4 h-4 text-primary" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs uppercase font-bold text-muted-foreground">Uploaded</span>
                                    <span className="text-sm text-foreground">{assetVersion?.createdAt ? new Date(assetVersion.createdAt).toLocaleDateString() : '-'}</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-9 h-9 bg-card rounded-md flex items-center justify-center shadow-sm">
                                    <Layers className="w-4 h-4 text-primary" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xs uppercase font-bold text-muted-foreground">Version</span>
                                    <span className="text-sm text-foreground">v{assetVersion?.version || '1.0'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Decision Block */}
                    {enableReview ? (
                        <div className="space-y-4">
                            <h3 className="text-lg font-semibold text-foreground">Status Update</h3>

                            {workflowStatus === WorkflowStatus.Approved ? (
                                <div className="p-4 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-200">
                                    <div className="flex items-center gap-2 mb-2">
                                        <CheckCircle className="h-5 w-5 text-emerald-600" />
                                        <h4 className="font-semibold">Asset Approved</h4>
                                    </div>
                                    <p className="text-sm leading-relaxed opacity-90">
                                        This asset is locked for final delivery. Further status updates or revisions are no longer permitted on this version.
                                    </p>
                                </div>
                            ) : (
                                    <div className="grid grid-cols-1 gap-2">
                                        <Button
                                            className="h-14 font-semibold border-2 transition-all duration-300 bg-white text-emerald-600 border-slate-200 hover:border-emerald-500 hover:bg-emerald-50 hover:text-emerald-600"
                                            variant="outline"
                                            onClick={() => onUpdateStatus(WorkflowStatus.Approved)}
                                        >
                                            <ThumbsUp className="mr-2 h-5 w-5 text-muted-foreground/30 group-hover:text-emerald-600" />
                                            Approve File
                                        </Button>
                                        <div className="grid grid-cols-2 gap-2">
                                            <Button
                                                className={cn(
                                                    "h-12 font-semibold border-2 transition-all duration-300",
                                                    workflowStatus === WorkflowStatus.Rejected
                                                        ? "bg-red-50 text-red-600 border-red-500 shadow-md shadow-red-500/10 hover:bg-red-50 hover:text-red-600 cursor-default"
                                                        : "bg-white text-red-600 border-slate-200 hover:border-red-500 hover:bg-red-50 hover:text-red-600"
                                                )}
                                                variant="outline"
                                                onClick={() => onUpdateStatus(WorkflowStatus.Rejected)}
                                                disabled={workflowStatus === WorkflowStatus.Rejected}
                                            >
                                                <X className="mr-2 h-4 w-4" />
                                                Reject
                                            </Button>
                                            <Button
                                                className={cn(
                                                    "h-12 font-semibold border-2 transition-all duration-300",
                                                    workflowStatus === WorkflowStatus.PendingReview
                                                        ? "bg-amber-50 text-amber-600 border-amber-500 shadow-md shadow-amber-500/10 hover:bg-amber-50 hover:text-amber-600 cursor-default"
                                                        : "bg-white text-amber-600 border-slate-200 hover:border-amber-500 hover:bg-amber-50 hover:text-amber-600"
                                                )}
                                                variant="outline"
                                                onClick={() => onUpdateStatus(WorkflowStatus.PendingReview)}
                                                disabled={workflowStatus === WorkflowStatus.PendingReview}
                                            >
                                                <RotateCcw className="mr-2 h-4 w-4" />
                                                Revise
                                            </Button>
                                        </div>
                                    </div>
                            )}
                        </div>
                    ) : (
                        <div className="p-4 bg-muted/50 rounded-lg border">
                            <p className="text-xs text-muted-foreground/40 leading-relaxed italic text-center">
                                Review actions are disabled for this link.
                            </p>
                        </div>
                    )}
                </div>
            </ScrollArea>
        </motion.aside>
    );
}
