import { Button } from "@/components/ui/button";
import { FileText, Upload as UploadIcon, History, ArrowRight, Lock } from "lucide-react";
import { useSubscription } from "@/hooks/use-subscription";
import { useToast } from "@/hooks/use-toast";
import type { AssetVersion } from "@shared/schema";
import { cn } from "@/lib/utils";

type VersionHistoryProps = {
  versions: AssetVersion[];
  currentVersionId: string;
  onVersionSelect: (id: string) => void;
  onCompareSelect: (id: string | null) => void;
};

export function VersionHistory({
  versions,
  currentVersionId,
  onVersionSelect,
  onCompareSelect,
}: VersionHistoryProps) {
  const sortedVersions = [...versions].sort(
    (a, b) => parseInt(b.version) - parseInt(a.version)
  );
  const { hasFeature } = useSubscription();
  const { toast } = useToast();

  return (
    <div className="group bg-card rounded-lg border border-border shadow-xl relative overflow-hidden flex flex-col max-h-[300px] sm:max-h-[500px]">
      {/* DESIGNER FILLER */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
        <div className="absolute -left-20 top-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
        <div className="absolute top-10 -left-10 w-40 h-40 bg-indigo-400/10 rounded-full blur-[50px]" />

        <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
          <svg width="100%" height="100%"><defs><pattern id="history-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#history-grid)" /></svg>
        </div>

        <div className="absolute -right-4 top-20 flex flex-col items-center gap-12 opacity-15 text-blue-500/40">
          <History className="w-24 h-24 rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700" />
          <FileText className="w-16 h-16 -rotate-12 group-hover:-translate-x-4 group-hover:rotate-12 transition-all duration-1000 delay-75" />
        </div>
      </div>

      <div className="relative z-10 px-4 sm:px-6 pt-4 sm:pt-6 pb-2 text-left">
        <h3 className="text-sm font-semibold text-muted-foreground/60  flex items-center gap-2">
          <History className="h-4 w-4 text-primary" />
          Version History
        </h3>
      </div>

      <div className="relative z-10 p-4 overflow-y-auto space-y-2">
        {sortedVersions.map((version) => {
          const isActive = currentVersionId === version.id;

          return (
            <div
              key={version.id}
              onClick={() => onVersionSelect(version.id)}
              className={cn(
                "group relative flex flex-col p-3 sm:p-4 rounded-lg cursor-pointer transition-all border",
                isActive
                  ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 border-primary"
                  : "bg-card border-transparent hover:bg-muted hover:border-border"
              )}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "w-6 h-6 rounded flex items-center justify-center text-sm font-semibold",
                    isActive ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary/10 text-primary"
                  )}>
                    V{version.version}
                  </div>
                  <span className={cn(
                    "text-xs font-semibold",
                    isActive ? "text-primary-foreground" : "text-foreground"
                  )}>
                    {isActive ? "Currently Viewing" : `Version ${version.version}`}
                  </span>
                </div>

                {/* Compare button removed from here as it is now at the top */}
              </div>

              <div className={cn(
                "text-sm uppercase font-medium tracking-widest opacity-60",
                isActive ? "text-primary-foreground" : "text-muted-foreground"
              )}>
                {new Date(version.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </div>

              {version.changes && (
                <p className={cn(
                  "mt-3 text-[11px] font-medium leading-relaxed line-clamp-2 italic",
                  isActive ? "text-primary-foreground/80" : "text-muted-foreground"
                )}>
                  "{version.changes}"
                </p>
              )}

              {isActive && (
                <div className="absolute right-4 top-1/2 -translate-y-1/2">
                  <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="relative z-10 p-4 bg-muted/50 border-t">
        <p className="text-sm text-center font-medium text-muted-foreground/20 ">
          {versions.length} Total Versions
        </p>
      </div>
    </div>
  );
}