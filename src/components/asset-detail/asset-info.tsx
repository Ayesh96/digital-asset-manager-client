import { Badge } from "@/components/ui/badge";
import type { Asset, AssetVersion } from "@shared/schema";
import {
  FileBox,
  Tag,
  Palette,
  Layout,
  Map,
  Flag,
  AlignLeft,
  TextQuote,
  HardDrive,
  FileType
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useSubscription } from "@/hooks/use-subscription";
import { Lock, HelpCircle } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Link } from "wouter";

type AssetInfoProps = {
  asset: Asset;
  version: AssetVersion;
};

export function AssetInfo({ asset, version }: AssetInfoProps) {
  const { hasFeature } = useSubscription();
  const isPro = hasFeature('advancedMetadata');

  const InfoRow = ({ icon: Icon, label, children }: { icon: any, label: string, children: React.ReactNode }) => (
    <div className="flex flex-col gap-1.5 text-left">
      <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
        <Icon className="h-3 w-3" />
        {label}
      </div>
      <div className="text-sm font-bold text-foreground">
        {children}
      </div>
    </div>
  );

  const colors =
    isPro && version.metadata?.colors?.length
      ? version.metadata.colors
      : null;

  return (
    <div className="group bg-card backdrop-blur-xl rounded-[2rem] border border-slate-200 dark:border-slate-800 shadow-xl relative overflow-hidden">
      {/* DESIGNER FILLER */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
        <div className="absolute -left-20 -top-20 w-80 h-80 bg-indigo-500/15 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
        <div className="absolute top-10 -left-10 w-40 h-40 bg-sky-400/10 rounded-full blur-[50px] opacity-40" />

        <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
          <svg width="100%" height="100%"><defs><pattern id="info-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#info-grid)" /></svg>
        </div>

        <div className="absolute -right-4 top-16 flex flex-col items-center gap-12 opacity-15 text-indigo-500/40">
          <FileBox className="w-28 h-28 rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700" />
          <Palette className="w-16 h-16 -rotate-12 group-hover:-translate-x-4 group-hover:rotate-12 transition-all duration-1000 delay-75" />
        </div>
      </div>

      <div className="relative z-10 px-4 sm:px-8 pt-6 sm:pt-8 pb-2 text-left">
        <h3 className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground/50 flex items-center gap-2">
          <FileBox className="h-4 w-4 text-primary" />
          Asset Details
        </h3>
      </div>

      <div className="relative z-10 p-4 sm:p-8 space-y-6 sm:space-y-8">
        {/* Core Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          <InfoRow icon={FileType} label="Format">
            {version.mimeType?.split("/")[1]?.toUpperCase() || "N/A"}
          </InfoRow>
          <InfoRow icon={HardDrive} label="Size">
            {version.fileSize
              ? `${(version.fileSize / 1024 / 1024).toFixed(2)} MB`
              : "N/A"}
          </InfoRow>
          {version.metadata?.dimensions && (
            <InfoRow icon={Layout} label="Dimensions">
              {`${(version.metadata as any).dimensions.width} x ${(version.metadata as any).dimensions.height}`}
            </InfoRow>
          )}
          {isPro && version.metadata?.orientation && (
            <InfoRow icon={AlignLeft} label="Orientation">
              <span className="capitalize">{version.metadata?.orientation || "Unknown"}</span>
            </InfoRow>
          )}
        </div>

        {/* Description Section */}
        {asset.description && (
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <InfoRow icon={TextQuote} label="Description">
              <p className="font-bold text-muted-foreground leading-relaxed italic">{asset.description}</p>
            </InfoRow>
          </div>
        )}

        {/* Extended Metadata */}
        <div className="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
          <TooltipProvider>
            {/* Tags (CORE) */}
            {version.metadata?.tags && version.metadata.tags.length > 0 && (
              <div className="space-y-3 text-left">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                  <Tag className="h-3 w-3" /> Tags
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {version.metadata.tags.map((tag: string, index: number) => (
                    <Badge key={index} variant="secondary" className="rounded-full font-semibold text-sm px-2.5">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Pro Preview Sections */}
            <div className={cn("space-y-6", !isPro && "opacity-60")}>
              {/* Colors */}
              <div className="space-y-3 text-left">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                    <Palette className="h-3 w-3" /> Brand Palette
                  </div>
                  {!isPro && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <div className="cursor-help"><Lock className="h-2.5 w-2.5 text-warning" /></div>
                      </TooltipTrigger>
                      <TooltipContent className="p-3 bg-popover border shadow-xl rounded-lg max-w-[180px]">
                        <p className="text-[11px] text-foreground font-semibold mb-2">Track brand colors and Hex codes directly on assets.</p>
                        <Link href="/billing">
                          <button className="text-sm font-semibold text-primary uppercase hover:underline tracking-widest">Upgrade to Pro</button>
                        </Link>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {colors ? (
                    colors.map((color: string, index: number) => (
                      <div
                        key={index}
                        className="group relative w-7 h-7 rounded-full border border-slate-200 dark:border-slate-700 shadow-sm transition-transform hover:scale-110 cursor-help"
                        style={{ backgroundColor: color }}
                        title={color}
                      >
                        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap text-[8px] font-semibold text-slate-400 uppercase">
                          {color}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-2">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="w-7 h-7 rounded-full border border-dashed border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center z-0">
                            <div className="w-1.5 h-1.5 rounded-full bg-slate-200 dark:bg-slate-700" />
                          </div>
                        ))}
                        </div>
                        <span className="text-[10px] uppercase font-bold text-muted-foreground/40 tracking-wider">Not set</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Campaign & Platform */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between pr-4">
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                      <Flag className="h-3 w-3" /> Campaign
                    </div>
                    {!isPro && <Lock className="h-2.5 w-2.5 text-muted-foreground/40" />}
                  </div>
                  {isPro && version.metadata?.campaign ? (
                    <Badge className="rounded-full bg-primary/10 text-primary border-none font-semibold text-sm px-3">
                      {version.metadata.campaign}
                    </Badge>
                  ) : (
                      <div className="inline-flex items-center px-3 py-1 rounded-full border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                        <span className="text-[10px] font-bold text-muted-foreground/40 italic uppercase tracking-wider leading-none">No campaign set</span>
                      </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-muted-foreground/60">
                      <Map className="h-3 w-3" /> Platforms
                    </div>
                    {!isPro && <Lock className="h-2.5 w-2.5 text-muted-foreground/40" />}
                  </div>
                  {isPro && version.metadata?.platforms && version.metadata.platforms.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {version.metadata.platforms.map((p: string, i: number) => (
                        <Badge key={i} variant="outline" className="rounded-full text-[9px] font-medium  text-muted-foreground/40">
                          {p}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                      <div className="inline-flex items-center px-3 py-1 rounded-full border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                        <span className="text-[10px] font-bold text-muted-foreground/40 italic uppercase tracking-wider leading-none">No platforms</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
}
