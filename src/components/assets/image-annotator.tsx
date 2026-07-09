import { useState, useRef, useEffect, useMemo } from "react";
import { getCompleteURL, getAssetUrl } from "@/lib/utils";
import type { AssetVersion, Comment } from "@shared/schema";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAnalytics } from "@/hooks/use-analytics";
import { Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

type ImageAnnotatorProps = {
  version: AssetVersion;
  comments: Comment[];
  onPinClick: (x: number, y: number) => void;
  activeCommentId?: string | null;
  pendingCoords?: { x: number, y: number } | null;
  isPinMode?: boolean;
  publicToken?: string;
  verifiedToken?: string | null;
  className?: string;
  imageClassName?: string;
  onSubmitInlineComment?: (x: number, y: number, content: string) => void;
  onCancelPin?: () => void;
};

export function ImageAnnotator({
  version,
  comments,
  onPinClick,
  activeCommentId,
  pendingCoords,
  isPinMode,
  publicToken,
  verifiedToken,
  className,
  imageClassName,
  onSubmitInlineComment,
  onCancelPin
}: ImageAnnotatorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { trackCustom } = useAnalytics();

  const baseURL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3071';
  let imageUrl = publicToken
    ? (version.urlPreview ? `${baseURL}/api/public/${publicToken}/content?type=preview` : `${baseURL}/api/public/${publicToken}/content`)
    : getAssetUrl(version.id, version.urlPreview ? 'preview' : undefined);

  if (publicToken && verifiedToken) {
    imageUrl += (imageUrl.includes('?') ? '&' : '?') + `token=${encodeURIComponent(verifiedToken)}`;
  }

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [inlineComment, setInlineComment] = useState("");
  const [hoveredPin, setHoveredPin] = useState<string | null>(null);
  const inlineInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (pendingCoords && inlineInputRef.current) {
      inlineInputRef.current.focus();
    }
  }, [pendingCoords]);

  const handleInlineSubmit = () => {
    if (pendingCoords && inlineComment.trim()) {
      onSubmitInlineComment?.(pendingCoords.x, pendingCoords.y, inlineComment);
      setInlineComment("");
    }
  };

  const handleInlineCancel = () => {
    setInlineComment("");
    onCancelPin?.();
  };

  const crossOrigin = publicToken ? undefined : "use-credentials";

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !isPinMode) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setMousePos({ x, y });
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isPinMode || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();

    // Support both touch-simulated clicks and standard clicks
    let clientX = e.clientX;
    let clientY = e.clientY;

    if (e.nativeEvent instanceof TouchEvent && e.nativeEvent.changedTouches.length > 0) {
      clientX = e.nativeEvent.changedTouches[0].clientX;
      clientY = e.nativeEvent.changedTouches[0].clientY;
    }

    const x = ((clientX - rect.left) / rect.width) * 100;
    const y = ((clientY - rect.top) / rect.height) * 100;

    setMousePos({ x, y }); // Update visual state just in case
    onPinClick(Math.round(x), Math.round(y));
  };

  const processedComments = useMemo(() => {
    const placed: { x: number, y: number, id: string }[] = [];
    const thresholdSq = 16; // 4% squared, represents proximity threshold roughly

    return comments
      .filter(c => c.xCoord != null && c.yCoord != null)
      .sort((a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime())
      .map((c, index) => {
        let x = c.xCoord!;
        let y = c.yCoord!;
        let attempts = 0;

        while (attempts < 20) {
          const collision = placed.find(p => {
            const dx = p.x - x;
            const dy = p.y - y;
            return (dx * dx + dy * dy) < thresholdSq;
          });

          if (!collision) break;

          // Offset slightly diagonally to avoid overlap
          x += 3.5;
          y += 3.5;

          if (x > 95) x = Math.max(5, x - 90);
          if (y > 95) y = Math.max(5, y - 90);

          attempts++;
        }

        placed.push({ x, y, id: c.id });
        return { ...c, renderX: x, renderY: y, displayIndex: index + 1 };
      });
  }, [comments]);

  return (
    <div 
      ref={containerRef}
      className={`relative group select-none overflow-hidden rounded-lg shadow-xl ${isPinMode ? 'cursor-none' : 'cursor-default'} ${className || ''}`}
      onClick={handleImageClick}
      onMouseMove={handleMouseMove}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <img 
        src={imageUrl} 
        alt={version.fileName}
        className={`w-full h-auto rounded-lg select-none ${imageClassName || ''}`}
        onMouseMove={handleMouseMove}
        draggable={false}
        crossOrigin={crossOrigin}
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      />
      
      {/* Precision Guides */}
      {isPinMode && (
        <div className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: `
                linear-gradient(90deg, transparent 0%, transparent calc(${mousePos.x}% - 0.5px), currentColor calc(${mousePos.x}% - 0.5px), currentColor calc(${mousePos.x}% + 0.5px), transparent calc(${mousePos.x}% + 0.5px)),
                linear-gradient(180deg, transparent 0%, transparent calc(${mousePos.y}% - 0.5px), currentColor calc(${mousePos.y}% - 0.5px), currentColor calc(${mousePos.y}% + 0.5px), transparent calc(${mousePos.y}% + 0.5px))
              `,
              color: 'rgba(59, 130, 246, 0.5)'
            }}
          />
          {/* Cursor Dot */}
          {!pendingCoords && (
            <div
              className="absolute w-4 h-4 -ml-2 -mt-2 rounded-full border-2 border-primary bg-white/80 shadow-sm"
              style={{ left: `${mousePos.x}%`, top: `${mousePos.y}%` }}
            >
              <div className="absolute inset-0 animate-ping rounded-full bg-primary/40" />
            </div>
          )}
        </div>
      )}

      {/* Existing Pins */}
      {processedComments.map((comment) => {
          return (
            <div
              key={comment.id}
              className={cn(
                "absolute w-7 h-7 -ml-3.5 -mt-3.5 rounded-full border-2 border-white flex items-center justify-center text-sm font-semibold transition-all duration-300 z-20 cursor-pointer shadow-lg",
                activeCommentId === comment.id 
                  ? "bg-primary text-white scale-125 z-40 shadow-[0_0_25px_rgba(59,130,246,0.6)] border-primary-foreground"
                  : "bg-black/80 text-white hover:bg-primary hover:scale-110"
              )}
              style={{ left: `${comment.renderX}%`, top: `${comment.renderY}%` }}
              onMouseEnter={() => setHoveredPin(comment.id)}
              onMouseLeave={() => setHoveredPin(null)}
              onClick={(e) => {
                e.stopPropagation();
                trackCustom('pin_clicked', { asset_version_id: version.id, comment_id: comment.id });
                onPinClick(comment.xCoord!, comment.yCoord!);
              }}
            >
              <div className="w-full h-full flex items-center justify-center">
                {comment.displayIndex}
              </div>

              {/* Custom Popup Bubble (matches VideoPlayer) */}
              <AnimatePresence>
                {(hoveredPin === comment.id || activeCommentId === comment.id) && (
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    className="absolute bottom-full mb-4 pointer-events-none z-50 whitespace-normal min-w-[150px] sm:min-w-[180px] w-max max-w-[200px] sm:max-w-[260px]"
                    style={{
                      left: '50%',
                      transform: `translateX(-${comment.renderX}%)`
                    }}
                  >
                    <div className="bg-black/90 backdrop-blur-xl text-white rounded-2xl px-4 py-3 shadow-2xl border border-white/10 ring-1 ring-white/5 relative z-10 w-full">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[10px] font-black text-primary uppercase tracking-[0.15em] shrink-0">Annotation #{comment.displayIndex}</span>
                        <span className="text-[10px] text-white/20">•</span>
                        <span className="text-[10px] font-bold text-white/60 truncate italic">
                          {(comment as any).user ? (comment as any).user.name : (comment as any).guestName || 'Guest'}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-white/95 leading-relaxed break-words line-clamp-4">
                        {comment.content}
                      </p>
                    </div>
                    {/* Arrow */}
                    <div
                      className="absolute w-3 h-3 bg-black/90 rotate-45 border-r border-b border-white/10 -bottom-1.5 z-0"
                      style={{
                        left: `clamp(16px, ${comment.renderX}%, calc(100% - 16px))`,
                        marginLeft: '-6px'
                      }}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}

        {/* Pending Pin */}
        {pendingCoords && (
        <>
          <div
            className="absolute w-8 h-8 -ml-4 -mt-4 rounded-full bg-primary text-white flex items-center justify-center shadow-[0_0_20px_rgba(59,130,246,0.5)] border-2 border-white z-30 animate-in zoom-in-50 duration-200"
            style={{ left: `${pendingCoords.x}%`, top: `${pendingCoords.y}%` }}
          >
            <span className="text-sm font-bold">+</span>
            <div className="absolute inset-0 animate-ping rounded-full bg-primary/40" />
          </div>

          {/* Inline Input Popup */}
          <div
            className={cn(
              "absolute z-40 animate-in slide-in-from-bottom-4 duration-300",
              pendingCoords.y > 75 ? "bottom-[calc(100%-var(--y)+24px)]" : "top-[calc(var(--y)+24px)]"
            )}
            style={{
              left: `${pendingCoords.x}%`,
              bottom: pendingCoords.y > 75 ? `${100 - pendingCoords.y}%` : undefined,
              transform: `translateX(-${pendingCoords.x}%) translateY(${pendingCoords.y <= 75 ? '24px' : '-48px'})`,
              '--y': `${pendingCoords.y}%`
            } as any}
          >
            <div className="bg-black/80 backdrop-blur-xl rounded-2xl border border-white/10 p-3 sm:p-4 shadow-2xl min-w-[280px] sm:min-w-[320px] max-w-[calc(100vw-32px)]">
              <div className="flex items-center gap-2 mb-3">
                <div className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
                </div>
                <span className="text-xs font-bold text-white/70 uppercase tracking-wider">
                  New Visual Annotation
                </span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  ref={inlineInputRef}
                  type="text"
                  value={inlineComment}
                  onChange={(e) => setInlineComment(e.target.value)}
                  onKeyDown={(e) => {
                    e.stopPropagation();
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleInlineSubmit();
                    }
                    if (e.key === 'Escape') {
                      handleInlineCancel();
                    }
                  }}
                  placeholder="Type your feedback..."
                  className="flex-1 bg-white/10 text-white placeholder:text-white/30 text-xs sm:text-sm font-medium rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 border border-white/10 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all font-sans"
                />
                <Button
                  size="icon"
                  onClick={handleInlineSubmit}
                  disabled={!inlineComment.trim()}
                  className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/30 transition-all hover:scale-105 active:scale-95 shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handleInlineCancel}
                  className="h-9 w-9 sm:h-11 sm:w-11 rounded-xl text-white/50 hover:text-white hover:bg-white/10 shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
