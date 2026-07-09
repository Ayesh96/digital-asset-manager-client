import { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, MessageSquarePlus, Send, X } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { Comment } from '@shared/schema';

interface VideoPlayerProps {
  src: string;
  poster?: string;
  className?: string;
  comments?: Comment[];
  onTimeUpdate?: (currentTime: number) => void;
  seekTo?: number | null;
  publicToken?: string;
  verifiedToken?: string | null;
  onAddComment?: (time: number) => void;
  onSubmitInlineComment?: (time: number, content: string) => void;
}

export function VideoPlayer({ 
  src, 
  poster, 
  className, 
  comments = [], 
  onTimeUpdate,
  seekTo,
  publicToken,
  verifiedToken,
  onAddComment,
  onSubmitInlineComment
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inlineInputRef = useRef<HTMLInputElement>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const [showInlineInput, setShowInlineInput] = useState(false);
  const [inlineComment, setInlineComment] = useState('');
  const [commentTimestamp, setCommentTimestamp] = useState(0);
  const [hoveredMarker, setHoveredMarker] = useState<string | null>(null);

  const hlsRef = useRef<Hls | null>(null);
  const lastReportedTime = useRef<number>(-1);

  // Parse comment timestamps for timeline markers
  const commentMarkers = comments
    .map(c => {
      if (!c.videoTimestamp) return null;
      let time = 0;
      if (typeof c.videoTimestamp === 'number') {
        time = c.videoTimestamp;
      } else if (typeof c.videoTimestamp === 'string') {
        const parts = c.videoTimestamp.split(':').map(Number);
        if (parts.length === 2) {
          time = parts[0] * 60 + parts[1];
        } else if (parts.length === 1) {
          time = parts[0];
        }
      }
      return { id: c.id, time, content: c.content, user: (c as any).user?.name || (c as any).guestName || 'Guest' };
    })
    .filter((c): c is { id: string, time: number, content: string, user: string } => c !== null);

  // Video event listeners
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleLoadedMetadata = () => setDuration(video.duration);

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      const intTime = Math.floor(video.currentTime);
      if (intTime !== lastReportedTime.current) {
        lastReportedTime.current = intTime;
        onTimeUpdate?.(video.currentTime);
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleEnded = () => setIsPlaying(false);

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('ended', handleEnded);
    };
  }, [onTimeUpdate]);

  // HLS Setup
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (src.endsWith('.m3u8')) {
      if (Hls.isSupported()) {
        if (hlsRef.current) hlsRef.current.destroy();
        const hls = new Hls({
          xhrSetup: (xhr, url) => {
            if (publicToken && verifiedToken) {
              const separator = url.includes('?') ? '&' : '?';
              const newUrl = `${url}${separator}token=${encodeURIComponent(verifiedToken)}`;
              xhr.open('GET', newUrl, true);
            } else if (url.startsWith('/') || url.includes(window.location.hostname)) {
              xhr.withCredentials = !publicToken;
            }
          }
        });
        hls.loadSource(src);
        hls.attachMedia(video);
        hlsRef.current = hls;
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = src;
      }
    } else {
      video.src = src;
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [src, publicToken]);

  // Handle external seek
  useEffect(() => {
    if (seekTo !== undefined && seekTo !== null && videoRef.current) {
      if (Math.abs(videoRef.current.currentTime - seekTo) > 0.5) {
        videoRef.current.currentTime = seekTo;
        if (!isPlaying) {
          videoRef.current.play().catch(() => { });
        }
      }
    }
  }, [seekTo]);

  // Idle timer for auto-hiding controls while playing
  useEffect(() => {
    if (!isPlaying) {
      setShowControls(true);
      return;
    }

    const resetIdle = () => {
      setShowControls(true);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        if (!showInlineInput) setShowControls(false);
      }, 2500);
    };

    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('mousemove', resetIdle);
    container.addEventListener('mouseenter', resetIdle);
    container.addEventListener('mouseleave', () => {
      if (isPlaying && !showInlineInput) setShowControls(false);
    });

    // Start the idle timer
    resetIdle();

    return () => {
      container.removeEventListener('mousemove', resetIdle);
      container.removeEventListener('mouseenter', resetIdle);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [isPlaying, showInlineInput]);

  // Keyboard shortcuts
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't capture if typing in the inline input
      if (showInlineInput && e.target === inlineInputRef.current) return;

      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (videoRef.current) {
            videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 5);
          }
          break;
        case 'ArrowRight':
          e.preventDefault();
          if (videoRef.current) {
            videoRef.current.currentTime = Math.min(duration, videoRef.current.currentTime + 5);
          }
          break;
        case 'f':
          e.preventDefault();
          toggleFullscreen();
          break;
        case 'm':
          e.preventDefault();
          toggleMute();
          break;
      }
    };

    container.addEventListener('keydown', handleKeyDown);
    // Make container focusable
    if (!container.hasAttribute('tabindex')) {
      container.setAttribute('tabindex', '0');
    }

    return () => container.removeEventListener('keydown', handleKeyDown);
  }, [showInlineInput, duration, isPlaying]);

  const togglePlay = useCallback(() => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
    }
  }, [isPlaying]);

  const toggleMute = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  }, [isMuted]);

  const handleVolumeChange = useCallback((value: number[]) => {
    const newVolume = value[0];
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    }
  }, []);

  const handleSeek = useCallback((value: number[]) => {
    const time = value[0];
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) {
      document.exitFullscreen();
      setIsFullscreen(false);
    } else if (containerRef.current) {
      containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    }
  }, []);

  const handleAddCommentClick = useCallback(() => {
    if (videoRef.current && isPlaying) {
      videoRef.current.pause();
    }
    const time = videoRef.current?.currentTime || 0;
    setCommentTimestamp(time);

    if (onSubmitInlineComment) {
      // Show inline input
      setShowInlineInput(true);
      setShowControls(true);
      setTimeout(() => inlineInputRef.current?.focus(), 100);
    } else if (onAddComment) {
      // Fallback: scroll to external comment section
      onAddComment(time);
    }
  }, [isPlaying, onAddComment, onSubmitInlineComment]);

  const handleInlineSubmit = useCallback(() => {
    if (inlineComment.trim() && onSubmitInlineComment) {
      onSubmitInlineComment(commentTimestamp, inlineComment.trim());
      setInlineComment('');
      setShowInlineInput(false);
    }
  }, [inlineComment, commentTimestamp, onSubmitInlineComment]);

  const handleInlineCancel = useCallback(() => {
    setInlineComment('');
    setShowInlineInput(false);
  }, []);

  const formatTime = (seconds: number) => {
    if (!isFinite(seconds) || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      ref={containerRef} 
      className={cn(
        "relative group bg-slate-950 rounded-xl overflow-hidden shadow-2xl ring-1 ring-white/10 focus:outline-none", 
        className
      )}
      tabIndex={0}
      onContextMenu={(e) => e.preventDefault()}
      onDragStart={(e) => e.preventDefault()}
    >
      <video
        ref={videoRef}
        poster={poster}
        className="w-full h-full max-h-[70vh] object-contain cursor-pointer"
        onClick={togglePlay}
        playsInline
        crossOrigin={publicToken ? undefined : "use-credentials"}
        onContextMenu={(e) => e.preventDefault()}
        controlsList="nodownload noplaybackrate"
        disablePictureInPicture
      />

      {/* Center Play Icon — shown when paused, subtle and non-intrusive */}
      {!isPlaying && duration > 0 && !showInlineInput && (
        <div
          className="absolute inset-0 flex items-center justify-center z-20 cursor-pointer pointer-events-none"
        >
          <div
            onClick={togglePlay}
            className="w-12 h-12 sm:w-20 sm:h-20 rounded-full bg-white/15 backdrop-blur-sm flex items-center justify-center transition-all duration-300 hover:bg-white/25 hover:scale-110 active:scale-95 pointer-events-auto cursor-pointer"
          >
            <Play className="w-5 h-5 sm:w-8 sm:h-8 text-white fill-white ml-0.5 sm:ml-1" />
          </div>
        </div>
      )}

      {/* Inline Comment Input — slides up from bottom */}
      {showInlineInput && (
        <div className="absolute bottom-[72px] sm:bottom-[88px] left-2 right-2 sm:left-4 sm:right-4 z-40 animate-in slide-in-from-bottom-4 duration-300">
          <div className="bg-black/80 backdrop-blur-xl rounded-2xl border border-white/10 p-3 sm:p-4 shadow-2xl">
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
              </div>
              <span className="text-xs font-bold text-white/70 uppercase tracking-wider">
                Feedback at {formatTime(commentTimestamp)}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <input
                ref={inlineInputRef}
                type="text"
                value={inlineComment}
                onChange={(e) => setInlineComment(e.target.value)}
                onKeyDown={(e) => {
                  e.stopPropagation(); // Prevent video keyboard shortcuts
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleInlineSubmit();
                  }
                  if (e.key === 'Escape') {
                    handleInlineCancel();
                  }
                }}
                placeholder="Type your feedback..."
                className="flex-1 bg-white/10 text-white placeholder:text-white/30 text-xs sm:text-sm font-medium rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 border border-white/10 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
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
      )}

      {/* Controls Overlay */}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-4 sm:p-6 pointer-events-none z-30 transition-opacity duration-300",
          showControls ? "opacity-100" : "opacity-0"
        )}
      >
        <div className="pointer-events-auto w-full flex flex-col gap-0 sm:gap-4">
          {/* Timeline */}
          <div className="relative group/timeline h-6 sm:h-8 flex items-center cursor-pointer">
            <div className="absolute w-full h-1 bg-white/20 rounded-full overflow-visible group-hover/timeline:h-2 transition-all pointer-events-none">
              {/* Progress bar */}
                <div 
                className="absolute h-full bg-primary rounded-full pointer-events-none"
                style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                />
                
              {/* Comment Markers with Tooltips */}
              {commentMarkers.map((marker) => {
                const isFiniteDuration = isFinite(duration) && duration > 0;
                const markerPct = isFiniteDuration ? (marker.time / duration) * 100 : 0;

                return (
                  <div
                    key={marker.id}
                      className="absolute top-1/2 -translate-y-1/2 pointer-events-auto z-20"
                      style={{ left: `${markerPct}%` }}
                      onMouseEnter={() => setHoveredMarker(marker.id)}
                      onMouseLeave={() => setHoveredMarker(null)}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (videoRef.current) videoRef.current.currentTime = marker.time;
                      }}
                    >
                      <div className="w-3 h-3 bg-yellow-400 border-2 border-black rounded-full hover:scale-150 transition-transform cursor-pointer" />

                      {/* Tooltip */}
                      {hoveredMarker === marker.id && (
                      <div
                        className="absolute bottom-full mb-3 pointer-events-none animate-in fade-in zoom-in-95 duration-150 whitespace-normal min-w-[150px] sm:min-w-[160px] w-max max-w-[200px] sm:max-w-[240px]"
                        style={{
                          left: '50%',
                          transform: `translateX(-${markerPct}%)`
                        }}
                      >
                        <div className="bg-black/90 backdrop-blur-md text-white rounded-xl px-4 py-3 shadow-2xl border border-white/10 relative z-10 w-full">
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className="text-[10px] font-bold text-primary uppercase tracking-wider shrink-0">{formatTime(marker.time)}</span>
                              <span className="text-[10px] text-white/30">•</span>
                              <span className="text-[10px] font-medium text-white/50 truncate">{marker.user}</span>
                            </div>
                            <p className="text-xs text-white/80 font-medium leading-relaxed line-clamp-3 break-words">{marker.content}</p>
                          </div>
                        <div
                          className="absolute w-2 h-2 bg-black/90 rotate-45 -bottom-1 border-r border-b border-white/10 z-0"
                          style={{
                            left: `clamp(12px, ${markerPct}%, calc(100% - 12px))`,
                            marginLeft: '-4px'
                          }}
                        />
                        </div>
                      )}
                    </div>
                  );
                })}
             </div>
             
            {/* Seek slider — sits above visual layer for interaction */}
             <Slider
               value={[currentTime]}
               min={0}
              max={isFinite(duration) && duration > 0 ? duration : 100}
               step={0.1}
               onValueChange={handleSeek}
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
             />
          </div>

          {/* Buttons Row */}
          <div className="flex items-center justify-between pb-1">
            <div className="flex items-center gap-1 sm:gap-4">
              <Button size="icon" variant="ghost" className="text-white hover:bg-white/10 hover:text-primary transition-colors h-8 w-8 sm:h-10 sm:w-10" onClick={togglePlay}>
                {isPlaying ? <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-current" /> : <Play className="w-5 h-5 sm:w-6 sm:h-6 fill-current" />}
              </Button>
              
              <div className="flex items-center gap-1 sm:gap-2 group/volume">
                <Button size="icon" variant="ghost" className="text-white hover:bg-white/10 h-8 w-8 sm:h-10 sm:w-10" onClick={toggleMute}>
                  {isMuted || volume === 0 ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
                </Button>
                <div className="hidden sm:block w-0 overflow-hidden group-hover/volume:w-24 transition-all duration-300">
                   <Slider
                     value={[isMuted ? 0 : volume]}
                     min={0}
                     max={1}
                     step={0.1}
                     onValueChange={handleVolumeChange}
                     className="w-24"
                   />
                </div>
              </div>
              
              <span className="text-xs sm:text-sm font-medium text-white/90 font-mono tracking-wider ml-2 sm:ml-0">
                {formatTime(currentTime)} / {isFinite(duration) ? formatTime(duration) : '--:--'}
              </span>
            </div>

            <div className="flex items-center gap-1 sm:gap-2">
              {/* Comment Button */}
              {(onAddComment || onSubmitInlineComment) && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-white hover:bg-white/10 hover:text-primary h-8 sm:h-9 rounded-lg px-2 sm:px-3 font-semibold transition-all flex items-center gap-2"
                  onClick={handleAddCommentClick}
                  disabled={duration === 0}
                >
                  <MessageSquarePlus className="w-4 h-4 sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline text-xs uppercase tracking-wider">Comment</span>
                </Button>
              )}

              <Button size="icon" variant="ghost" className="text-white hover:bg-white/10 h-8 w-8 sm:h-10 sm:w-10" onClick={toggleFullscreen}>
                {isFullscreen ? <Minimize className="w-4 h-4 sm:w-5 sm:h-5" /> : <Maximize className="w-4 h-4 sm:w-5 sm:h-5" />}
               </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
