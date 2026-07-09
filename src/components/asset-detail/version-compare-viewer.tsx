import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { getAssetUrl, cn } from "@/lib/utils";
import type { AssetVersion } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X, GitCompare, Maximize2, Minimize2, MoveHorizontal, Layers, Settings, Image as ImageIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type VersionCompareViewerProps = {
  versionA?: AssetVersion;
  versionB?: AssetVersion;
  isOpen?: boolean;
  onClose?: () => void;
  // If we want to support passing IDs instead (for the new AssetDetail layout)
  assetId?: string;
  versionAId?: string;
  versionBId?: string;
};

export function VersionCompareViewer({
  versionA: propsVersionA,
  versionB: propsVersionB,
  isOpen,
  onClose
}: VersionCompareViewerProps) {
  const [sliderValue, setSliderValue] = useState(50);

  if (!isOpen || !propsVersionA || !propsVersionB) return null;

  const versionA = propsVersionA;
  const versionB = propsVersionB;

  const isImage = (v: AssetVersion) => (v.metadata?.type || v.mimeType || "").startsWith("image/");
  const isVideo = (v: AssetVersion) => (v.metadata?.type || v.mimeType || "").startsWith("video/");

  const urlA = getAssetUrl(versionA.id, versionA.urlPreview ? 'preview' : undefined);
  const urlB = getAssetUrl(versionB.id, versionB.urlPreview ? 'preview' : undefined);

  const canCompare = (isImage(versionA) || isVideo(versionA)) && (isImage(versionB) || isVideo(versionB));

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose?.()}>
      <DialogContent className="w-full sm:w-full sm:max-w-6xl p-0 overflow-hidden bg-card backdrop-blur-xl group !bottom-0 !top-[auto] !translate-y-0 !rounded-b-none !rounded-t-[2rem] sm:!bottom-[auto] sm:!top-[50%] sm:!-translate-y-1/2 sm:!rounded-[2.5rem] !mb-0 border-x-0 border-b-0 sm:border border-slate-200 dark:border-slate-800 h-[92dvh] sm:h-[85vh] !data-[state=open]:slide-in-from-bottom-full sm:!data-[state=open]:slide-in-from-top-[48%] shadow-2xl">

        {/* Mobile Grab Handle */}
        <div className="w-full flex justify-center pt-3 pb-1 sm:hidden absolute top-0 left-0 z-50">
          <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full" />
        </div>

        {/* DESIGNER FILLER BACKGROUND */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0">
          <div className="absolute -left-20 -top-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
          <div className="absolute top-0 right-0 h-full w-full opacity-[0.03] [mask-image:linear-gradient(to_bottom,white,transparent)]">
            <svg width="100%" height="100%"><defs><pattern id="compare-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#compare-grid)" /></svg>
          </div>
          <div className="absolute -right-4 top-20 flex flex-col items-center gap-12 text-indigo-500 opacity-20">
            <GitCompare className="w-24 h-24 -rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700" />
            <Layers className="w-16 h-16 rotate-12 group-hover:-translate-y-4 group-hover:rotate-12 transition-all duration-1000 delay-75" />
          </div>
        </div>

        <div className="flex flex-col h-full relative z-10">
          {/* Header */}
          <div className="flex items-center justify-between px-6 sm:px-8 py-5 sm:py-6 border-b border-slate-200/60 dark:border-slate-800/60 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <GitCompare className="h-5 w-5 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-xl font-bold text-foreground tracking-tight">Version Comparison</DialogTitle>
                <DialogDescription className="text-muted-foreground text-[10px] font-bold uppercase tracking-wider">
                  Comparing V{versionA.version} <span className="text-primary/40 mx-1">→</span> V{versionB.version}
                </DialogDescription>
              </div>
            </div>
            {/* <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="rounded-full hover:bg-muted text-muted-foreground"
            >
              <X className="h-5 w-5" />
            </Button> */}
          </div>

          {/* Comparison Area */}
          <div className="flex-1 relative bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-center p-4 sm:p-8 overflow-hidden">
            {!canCompare ? (
              <div className="flex flex-col items-center gap-4 text-center max-w-sm">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                  <Maximize2 className="h-8 w-8 text-muted-foreground/30" />
                </div>
                <h3 className="text-lg font-bold text-foreground tracking-tight">Unsupported comparison</h3>
                <p className="text-muted-foreground text-xs font-medium leading-relaxed max-w-[280px]">Visual comparison is currently available for image and video assets only.</p>
              </div>
            ) : (
                <div className="relative w-full h-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800 bg-card group">
                {/* Base Layer (Version A) */}
                  <div className="absolute inset-0 bg-muted">
                    {isImage(versionA) ? (
                      <img src={urlA} className="w-full h-full object-contain" alt={`V${versionA.version}`} />
                    ) : (
                      <video src={urlA} className="w-full h-full object-contain" muted autoPlay loop />
                    )}
                    <div className="absolute top-6 left-6 px-3 py-1.5 bg-black/60 backdrop-blur-md rounded-full border border-white/10 text-sm font-semibold text-white/80  leading-none">
                      V{versionA.version} · Original
                    </div>
                  </div>

                  {/* Compare Layer (Version B) */}
                  <div
                    className="absolute inset-0 z-10 overflow-hidden"
                    style={{ clipPath: `inset(0 ${100 - sliderValue}% 0 0)` }}
                  >
                    <div className="absolute inset-0 bg-muted w-full h-full">
                      {isImage(versionB) ? (
                        <img src={urlB} className="w-full h-full object-contain" alt={`V${versionB.version}`} />
                      ) : (
                        <video src={urlB} className="w-full h-full object-contain" muted autoPlay loop />
                      )}
                    </div>
                    <div className="absolute top-6 right-6 px-3 py-1.5 bg-primary/20 backdrop-blur-md rounded-full border border-primary/20 text-xs font-bold text-primary leading-none">
                      V{versionB.version} · Latest
                    </div>
                  </div>

                  {/* Controls Overlay */}
                  <div className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-30 w-full max-w-lg px-6 sm:px-12 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0">
                    <div className="bg-background/90 dark:bg-slate-900/90 backdrop-blur-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-2xl">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-sm font-semibold text-foreground/60 ">Slide to Compare</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-muted-foreground">V{versionA.version}</span>
                          <div className="w-12 h-1 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-primary transition-all" style={{ width: `${sliderValue}%` }} />
                          </div>
                          <span className="text-xs font-semibold text-muted-foreground">V{versionB.version}</span>
                        </div>
                      </div>
                      <Slider
                        value={[sliderValue]}
                        onValueChange={([val]) => setSliderValue(val)}
                        max={100}
                        step={0.1}
                        className="cursor-ew-resize"
                      />
                    </div>
                  </div>

                  {/* Drag Handle Line */}
                  <div 
                    className="absolute inset-y-0 z-20 w-px bg-primary/40 backdrop-blur-sm pointer-events-none transition-all duration-300"
                    style={{ left: `${sliderValue}%` }}
                  >
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 bg-primary shadow-2xl rounded-full border border-primary/50 flex items-center justify-center cursor-ew-resize pointer-events-auto hover:scale-110 active:scale-95 transition-transform duration-200">
                      <MoveHorizontal className="h-5 w-5 text-white" />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Info */}
          <div className="px-6 sm:px-8 py-4 bg-white/50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="flex flex-col">
                <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest leading-tight">Comparison</span>
                <span className="text-[11px] font-bold text-primary leading-tight">Sync Mode</span>
              </div>
              <div className="w-px h-6 bg-slate-200 dark:bg-slate-800" />
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-tight leading-none">Active</span>
              </div>
            </div>
            <p className="text-[11px] font-bold text-muted-foreground/40 uppercase tracking-tighter">Press Esc to exit</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
