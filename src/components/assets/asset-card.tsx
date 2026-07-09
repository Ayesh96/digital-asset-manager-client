import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn, getAssetUrl } from "@/lib/utils";
import { AssetWithRelations, WorkflowStatus } from "@shared/schema";
import { motion } from "framer-motion";
import { Calendar, ExternalLink, FileText, Image, MessageCircle, Video } from "lucide-react";
import { Link } from "wouter";
import { AssetActions } from "./asset-actions";

interface AssetCardProps {
  asset: AssetWithRelations;
  onDelete?: (assetId: string) => void;
  canDelete?: boolean;
}

export function AssetCard({ asset, onDelete, canDelete }: AssetCardProps) {
  const currentVersion = asset.versions?.[0];
  const ASSET_URL = import.meta.env.VITE_ASSET_URL || '';

  const getWorkflowStatusDisplay = (workflowStatus: WorkflowStatus) => {
    let colorClass = "bg-slate-100 text-slate-800";
    let displayText = workflowStatus.charAt(0).toUpperCase() + workflowStatus.slice(1).replace("-", " ");

    switch (workflowStatus) {
      case WorkflowStatus.Draft:
        colorClass = "bg-slate-100 dark:bg-slate-800/40 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700";
        break;
      case WorkflowStatus.PendingReview:
        colorClass = "bg-amber-100/10 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400 border-amber-200/20 dark:border-amber-800/30";
        break;
      case WorkflowStatus.Approved:
        colorClass = "bg-emerald-100/10 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-400 border-emerald-200/20 dark:border-emerald-800/30";
        break;
      case WorkflowStatus.Rejected:
        colorClass = "bg-rose-100/10 dark:bg-rose-900/40 text-rose-700 dark:text-rose-400 border-rose-200/20 dark:border-rose-800/30";
        break;
      case WorkflowStatus.Completed:
        colorClass = "bg-blue-100/10 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400 border-blue-200/20 dark:border-blue-800/30";
        break;
      case WorkflowStatus.ChangesRequested:
        colorClass = "bg-orange-100/10 dark:bg-orange-900/40 text-orange-700 dark:text-orange-400 border-orange-200/20 dark:border-orange-800/30";
        displayText = "Changes Requested";
        break;
      case WorkflowStatus.InRevision:
        colorClass = "bg-indigo-100/10 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400 border-indigo-200/20 dark:border-indigo-800/30";
        displayText = "In Revision";
        break;
      case WorkflowStatus.Archived:
        colorClass = "bg-slate-100/20 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 border-slate-300/30 dark:border-slate-700/50";
        displayText = "Archived";
        break;
      default:
        break;
    }
    return { colorClass, displayText };
  };

  const getFileIcon = () => {
    if (!currentVersion) return <FileText className="h-8 w-8 text-slate-200" />;
    if (currentVersion.type === "link") return <ExternalLink className="h-8 w-8 text-blue-400" />;
    if (currentVersion.mimeType?.startsWith("image/")) return <Image className="h-8 w-8 text-emerald-300" />;
    if (currentVersion.mimeType?.startsWith("video/")) return <Video className="h-8 w-8 text-indigo-300" />;
    return <FileText className="h-8 w-8 text-slate-200" />;
  };

  const url = currentVersion
    ? getAssetUrl(currentVersion.id, currentVersion.urlThumbnail ? 'thumbnail' : undefined)
    : "";
  const showThumbnail = currentVersion && (currentVersion.urlThumbnail || (currentVersion.mimeType?.startsWith("image/") && currentVersion.url));

  const { colorClass, displayText } = getWorkflowStatusDisplay(asset.workflowStatus);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
      className="group relative"
    >
      {/* Structural Layers for Depth (Stacking Effect) */}
      <div className="absolute inset-0 bg-slate-200/40 dark:bg-slate-800/40 rounded-[1.5rem] translate-y-2 scale-[0.97] transition-transform duration-500 group-hover:translate-y-3" />
      <div className="absolute inset-0 bg-slate-100/60 dark:bg-slate-900/40 rounded-[1.5rem] translate-y-1 scale-[0.99] transition-transform duration-500 group-hover:translate-y-1.5" />

      {/* Main Surface Card */}
      <div className={cn(
        "relative flex flex-col bg-card rounded-[1.5rem] border border-slate-200 dark:border-slate-800 transition-all duration-500 overflow-hidden",
        "shadow-[0_2px_8px_-2px_rgba(0,0,0,0.02),0_10px_20px_-5px_rgba(0,0,0,0.03)]",
        "group-hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.12),0_0_0_1px_rgba(var(--primary-rgb),0.05)]",
        "group-hover:border-primary/20",
        "flex-1"
      )}>

        <Link href={`/assets/${asset.id}`} className="block flex-1 flex flex-col">
          {/* Asset Preview Section */}
          <div className="relative aspect-[5/4] bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center overflow-hidden border-b border-slate-200 dark:border-slate-800">
            {/* Soft Ambient Light on Hover */}
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/0 via-transparent to-primary/0 group-hover:from-primary/[0.03] group-hover:to-primary/[0.03] transition-colors duration-700" />

            {showThumbnail ? (
              <img
                src={url!}
                alt={asset.title}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                crossOrigin="use-credentials"
              />
            ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 group-hover:border-primary/20 transition-all duration-500">
                    {getFileIcon()}
                  </div>
                  <span className="text-[9px] font-bold uppercase tracking-[0.3em] text-slate-300 dark:text-slate-600">
                    {currentVersion?.fileName?.split('.').pop() || "Object"}
                  </span>
                </div>
            )}

            {/* Premium Status Badge */}
            <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-20 flex items-center gap-1.5 sm:gap-2">
              <div className={cn(
                "px-2 sm:px-2.5 py-0.5 sm:py-1 rounded-full text-[8px] sm:text-[9px] font-bold uppercase tracking-wider backdrop-blur-md border shadow-sm",
                colorClass
              )}>
                {displayText}
              </div>
              <div className="px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-[8px] sm:text-[9px] font-bold bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-muted-foreground shadow-sm">
                V{currentVersion?.version || "1.0"}
              </div>
            </div>
          </div>

          {/* Info Content */}
          <div className="p-3 sm:p-5 flex flex-col flex-1 bg-card">
            <div className="mb-2 sm:mb-4">
              <h3 className="text-sm sm:text-md font-bold text-slate-900 dark:text-slate-100 leading-snug truncate group-hover:text-primary transition-colors duration-300">
                {asset.title}
              </h3>
              <p className="text-[10px] sm:text-xs font-medium text-slate-400 dark:text-slate-500 mt-0.5 sm:mt-1 line-clamp-1">
                {asset.description || "Experimental Asset Draft"}
              </p>

              {/* Tags Area */}

            </div>

            <div className="mt-auto space-y-3 sm:space-y-4">
              <div className="flex items-center justify-between">
                {currentVersion?.metadata?.tags && Array.isArray(currentVersion.metadata.tags) && currentVersion.metadata.tags.length > 0 ? (
                  <div className="flex flex-wrap gap-1 sm:gap-1.5 mt-2 sm:mt-3">
                    {currentVersion.metadata.tags.slice(0, 3).map((tag: string, i: number) => (
                      <span key={i} className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-foreground/70 px-1 sm:px-1.5 py-0.5 border border-slate-200 dark:border-slate-800 rounded-md bg-slate-50 dark:bg-slate-800/40">
                        {tag}
                      </span>
                    ))}
                    {currentVersion.metadata.tags.length > 3 && (
                      <span className="text-[8px] sm:text-[9px] font-bold text-slate-300 px-1">+{currentVersion.metadata.tags.length - 3}</span>
                    )}
                  </div>
                ) : (
                    <div className="flex flex-wrap gap-1 sm:gap-1.5 mt-2 sm:mt-3">
                      <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 px-1 sm:px-1.5 py-0.5 border border-transparent rounded-md">
                      No tags
                    </span>
                  </div>
                )}
                {/* Stats */}
                <div className="flex items-center gap-2 sm:gap-4 mt-2 sm:mt-0">
                  {currentVersion?.comments && currentVersion.comments.length > 0 && (
                    <div className="flex items-center gap-1 sm:gap-1.5 text-slate-400 dark:text-slate-500">
                      <MessageCircle className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      <span className="text-[10px] sm:text-[11px] font-black">{currentVersion.comments.length}</span>
                    </div>
                  )}
                  {asset.dueDate && (
                    <div className="flex items-center gap-1 sm:gap-1.5 text-slate-400 dark:text-slate-500">
                      <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      <span className="text-[10px] sm:text-[11px] font-black">
                        {new Date(asset.dueDate).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Dynamic Haptic Accent Bar */}
              <div className="h-[2px] w-full bg-slate-50 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-primary/40 w-0 group-hover:w-full transition-all duration-1000 ease-out" />
              </div>
            </div>
          </div>
        </Link>

        {/* Action Layer (Floating) */}
        <div className="absolute top-3 right-3 z-30 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-1 group-hover:translate-y-0">
          <div className="bg-popover/95 backdrop-blur-xl rounded-xl shadow-2xl border border-slate-200 dark:border-slate-800 scale-90 group-hover:scale-100 transition-transform">
            <AssetActions
              asset={asset}
              version={currentVersion}
              onDelete={onDelete}
              canDelete={canDelete}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
