import { Button } from "@/components/ui/button";
import { Download, FileIcon } from "lucide-react";
import { ImageAnnotator } from "@/components/assets/image-annotator";
import { AssetVersion } from "@shared/schema";
import { motion } from "framer-motion";
import { VideoPlayer } from "@/components/asset-detail/video-player";

interface PublicAssetPreviewProps {
    assetVersion?: AssetVersion;
    contentUrl: string;
    comments: any[];
    pendingCoords: { x: number; y: number } | null;
    isPinMode: boolean;
    onPinClick: (x: number, y: number) => void;
    publicToken?: string;
    verifiedToken?: string | null;
    onDownload: () => void;
    onTimeUpdate?: (time: number) => void;
    onAddComment?: (time: number) => void;
    currentVideoTime?: number | null;
    activeCommentId?: string | null;
    onSubmitInlineComment?: (timeOrX: number, contentOrY: string | number, content?: string) => void;
    onCancelPin?: () => void;
}

export function PublicAssetPreview({
    assetVersion,
    contentUrl,
    comments,
    pendingCoords,
    isPinMode,
    onPinClick,
    publicToken,
    verifiedToken,
    onDownload,
    onTimeUpdate,
    onAddComment,
    currentVideoTime,
    activeCommentId,
    onSubmitInlineComment,
    onCancelPin
}: PublicAssetPreviewProps) {

    const isImage = assetVersion?.mimeType?.startsWith("image");
    const isVideo = assetVersion?.mimeType?.startsWith("video");

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="w-full min-h-[500px] max-h-[85vh] bg-card rounded-lg border shadow-lg overflow-hidden flex items-center justify-center relative group"
        >
            <div className="absolute inset-0 bg-[radial-gradient(var(--border)_1px,transparent_1px)] [background-size:16px_16px] opacity-30" />

            <div className="relative z-10 w-full h-full flex items-center justify-center p-8">
                {isImage ? (
                    <ImageAnnotator
                        version={assetVersion as any}
                        comments={comments}
                        onPinClick={onPinClick}
                        pendingCoords={pendingCoords}
                        isPinMode={isPinMode}
                        publicToken={publicToken}
                        verifiedToken={verifiedToken}
                        className="w-fit h-fit shadow-2xl mx-auto"
                        imageClassName="max-h-[75vh] w-auto max-w-full object-contain"
                        onSubmitInlineComment={onSubmitInlineComment}
                        onCancelPin={onCancelPin}
                    />
                ) : isVideo ? (
                        <div className="w-full h-full flex items-center justify-center max-h-[75vh]">
                            <VideoPlayer
                                src={contentUrl}
                                className="max-h-full w-full rounded-xl shadow-2xl bg-black"
                                comments={comments}
                                onTimeUpdate={onTimeUpdate}
                                onAddComment={onAddComment}
                                onSubmitInlineComment={onSubmitInlineComment}
                                publicToken={publicToken}
                                verifiedToken={verifiedToken}
                                seekTo={(() => {
                                    if (!activeCommentId) return undefined;
                                    const activeComment = comments.find(c => c.id === activeCommentId);
                                    if (!activeComment?.videoTimestamp) return undefined;
                                    if (typeof activeComment.videoTimestamp === 'number') return activeComment.videoTimestamp;
                                    const parts = String(activeComment.videoTimestamp).split(':').map(Number);
                                    return parts.length === 2 ? parts[0] * 60 + parts[1] : parts[0];
                                })()}
                            />
                        </div>
                ) : (
                    <div className="text-center p-12 bg-muted/50 rounded-lg border-2 border-dashed flex flex-col items-center">
                        <div className="w-20 h-20 bg-card rounded-lg shadow-sm flex items-center justify-center mb-4">
                            <FileIcon className="h-10 w-10 text-muted-foreground/30" />
                        </div>
                        <p className="text-lg font-semibold text-foreground">No visual preview available</p>
                        <p className="text-sm text-muted-foreground mt-1 mb-6">{assetVersion?.fileName}</p>
                        <Button variant="outline" className="rounded-full px-8" onClick={onDownload}>
                            <Download className="mr-2 h-4 w-4" /> Download Original
                        </Button>
                    </div>
                )}
            </div>
        </motion.div>
    );
}
