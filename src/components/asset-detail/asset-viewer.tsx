import { Button } from "@/components/ui/button";
import { FileText, ExternalLink, Download } from "lucide-react";
import type { AssetVersion, Comment } from "@shared/schema";
import { getCompleteURL, getAssetUrl } from "@/lib/utils";
import { ImageAnnotator } from "../assets/image-annotator";
import { VideoPlayer } from "./video-player";

type AssetViewerProps = {
  version: AssetVersion;
  comments?: Comment[];
  onPinClick?: (x: number, y: number) => void;
  activeCommentId?: string | null;
  pendingCoords?: { x: number, y: number } | null;
  isPinMode?: boolean;
  publicToken?: string;
  onTimeUpdate?: (time: number) => void;
  onAddComment?: (time: number) => void;
  externalSeekTime?: number | null;
  onSubmitInlineComment?: (timeOrX: number, contentOrY: string | number, content?: string) => void;
  onCancelPin?: () => void;
};

export function AssetViewer({ version, comments, onPinClick, activeCommentId, pendingCoords, isPinMode, publicToken, onTimeUpdate, onAddComment, externalSeekTime, onSubmitInlineComment, onCancelPin }: AssetViewerProps) {
  const isImageFile = version.mimeType?.startsWith("image/");
  const isVideoFile = version.mimeType?.startsWith("video/");

  const baseURL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3071';
  const previewUrl = publicToken
    ? (version.urlPreview ? `${baseURL}/api/public/${publicToken}/content?type=preview` : `${baseURL}/api/public/${publicToken}/content`)
    : getAssetUrl(version.id, version.urlPreview ? 'preview' : undefined);

  const originalUrl = publicToken
    ? `${baseURL}/api/public/${publicToken}/content`
    : getAssetUrl(version.id);

  if (version.type === "link") {
    return (
      <div className="border-2 border-dashed rounded-lg p-8 text-center bg-muted/5">
        <ExternalLink className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
        <h3 className="text-lg font-semibold text-foreground mb-2">
          External Link
        </h3>
        <p className="text-sm text-muted-foreground mb-4 font-medium">
          This asset is hosted externally
        </p>
        <Button asChild>
          <a href={version.url!} target="_blank" rel="noopener noreferrer">
            Open Link
          </a>
        </Button>
      </div>
    );
  }

  if (isImageFile && previewUrl) {
    if (comments && onPinClick) {
      return (
        <ImageAnnotator
          version={version}
          comments={comments}
          onPinClick={onPinClick}
          activeCommentId={activeCommentId}
          pendingCoords={pendingCoords}
          isPinMode={isPinMode}
          publicToken={publicToken}
          onSubmitInlineComment={(x, y, content) => {
            onSubmitInlineComment?.(x, y, content);
          }}
          onCancelPin={onCancelPin}
        />
      );
    }
    return (
      <img
        src={previewUrl}
        alt={version.metadata?.altText || version.fileName || 'Asset preview'}
        className="w-full rounded-lg shadow-sm"
        crossOrigin={publicToken ? undefined : "use-credentials"}
      />
    );
  }

  if (isVideoFile && previewUrl) {
    // Construct HLS URL if available and not in public mode (for now, unless public HLS route is added)
    // Actually, we can try to use HLS if we have the route, but public route needs update.
    // So we stick to internal HLS for now.
    const hlsUrl = !publicToken && version.metadata?.hlsUrl
      ? `${baseURL}/api/assets/file/${version.id}/hls/index.m3u8`
      : undefined;

    // Safari/iOS have known issues Scrubbing WebM files over chunked proxy streams.
    // We should pass the direct URL (which allows the browser full buffering control).
    const videoSrc = hlsUrl || (isVideoFile && version.mimeType === 'video/webm' ? originalUrl : previewUrl);

    // Calculate seek time from active comment
    let seekTo: number | undefined;
    if (activeCommentId && comments) {
      const activeComment = comments.find(c => c.id === activeCommentId);
      if (activeComment?.videoTimestamp) {
        if (typeof activeComment.videoTimestamp === 'number') {
          seekTo = activeComment.videoTimestamp;
        } else {
          // Parse "MM:SS" or "SS"
          const parts = String(activeComment.videoTimestamp).split(':').map(Number);
          if (parts.length === 2) seekTo = parts[0] * 60 + parts[1];
          else if (parts.length === 1) seekTo = parts[0];
        }
      }
    }

    const finalSeekTo = externalSeekTime ?? seekTo;

    return (
      <VideoPlayer
        src={videoSrc}
        poster={version.urlThumbnail ? (publicToken ? `${baseURL}/api/public/${publicToken}/content?type=thumbnail` : getAssetUrl(version.id, 'thumbnail')) : undefined}
        className="max-h-[70vh] w-full rounded-lg shadow-sm"
        comments={comments}
        seekTo={finalSeekTo}
        publicToken={publicToken}
        onTimeUpdate={onTimeUpdate}
        onAddComment={onAddComment}
        onSubmitInlineComment={onSubmitInlineComment}
      />
    );
  }

  return (
    <div className="border-2 border-dashed border-border rounded-lg p-8 text-center bg-muted/5">
      <FileText className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
      <h3 className="text-lg font-semibold text-foreground mb-2">
        {version.metadata?.fileName}
      </h3>
      <p className="text-sm text-muted-foreground mb-4 font-medium">
        {version.metadata?.type} •{" "}
        {version.metadata?.size
          ? (version.metadata.size / 1024 / 1024).toFixed(2) + " MB"
          : "Unknown size"}
      </p>
      <Button asChild>
        <a
          href={originalUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Download className="mr-2 h-4 w-4" />
          Download
        </a>
      </Button>
    </div>
  );
}
