import { useState, useMemo, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, useLocation } from "wouter";
import { PageHeader } from "@/components/common/page-header";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, FileText, Upload as UploadIcon, Pin, Share2, Trash2, Clock, Info, GitCompare, Edit, Zap, Play, Box } from "lucide-react";
import type { AssetWithRelations, User, WorkflowStatus, AssetVersion, Comment, CommentWithUser } from "@shared/schema";
import { AssetHeader } from "@/components/asset-detail/asset-header";
import { AssetViewer } from "@/components/asset-detail/asset-viewer";
import { AssetInfo } from "@/components/asset-detail/asset-info";
import { AssetSidebar } from "@/components/asset-detail/asset-sidebar";
import { VersionHistory } from "@/components/asset-detail/version-history";
import { ShareDialog } from "@/components/share/share-dialog";
import { useAuth } from "@/hooks/use-auth";
import { useSubscription } from "@/hooks/use-subscription";
import { Lock } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { UploadVersionDialog } from "@/components/assets/upload-version-dialog";
import { EditAssetDialog } from "@/components/assets/edit-asset-dialog";
import { VersionCompareViewer } from "@/components/asset-detail/version-compare-viewer";
import { API_USERS, API_ASSETS } from "@/globals/constants/endpoints";
import { CommentSection } from "@/components/assets/comment-section";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { api } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Link } from "wouter";
import { useAnalytics } from "@/hooks/use-analytics";

export default function AssetDetail() {
  const [, params] = useRoute("/assets/:id");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { hasFeature } = useSubscription();
  const { trackAssetView, trackWorkflowStatusChange, trackVersionCompare } = useAnalytics();

  const assetId = params?.id;
  const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);
  const [compareVersionId, setCompareVersionId] = useState<string | null>(null);
  const [pendingCommentCoords, setPendingCommentCoords] = useState<{ x: number; y: number } | null>(null);
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);
  const [currentVideoTime, setCurrentVideoTime] = useState<number | null>(null);
  const [isPinMode, setIsPinMode] = useState(false);
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pendingCommentCoords) setPendingCommentCoords(null);
        if (isPinMode) setIsPinMode(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pendingCommentCoords, isPinMode]);

  const { data: users } = useQuery<User[]>({
    queryKey: [API_USERS],
  });

  const { data: asset, isLoading, error } = useQuery<AssetWithRelations, Error>({
    queryKey: [API_ASSETS, assetId],
    queryFn: () => api.getAsset(assetId!).then((data) => {
      if (!selectedVersionId && data?.versions?.length > 0) {
        const sorted = [...data.versions].sort(
          (a, b) => parseInt(b.version) - parseInt(a.version)
        );
        setSelectedVersionId(sorted[0].id);
      }
      if (data) {
        trackAssetView(data.id, data.versions?.[0]?.mimeType || 'unknown');
      }
      return data;
    }),
    enabled: !!assetId,
  });
  const sortedVersions = asset?.versions
    ? [...asset.versions].sort((a, b) => parseInt(b.version) - parseInt(a.version))
    : [];

  const previousVersionsLength = useRef(sortedVersions.length);
  useEffect(() => {
    if (sortedVersions.length > previousVersionsLength.current) {
      if (sortedVersions[0]) {
        setSelectedVersionId(sortedVersions[0].id);
      }
    }
    previousVersionsLength.current = sortedVersions.length;
  }, [sortedVersions.length, sortedVersions]);

  const currentVersion = selectedVersionId
    ? sortedVersions.find((v) => v.id === selectedVersionId) || sortedVersions[0]
    : sortedVersions[0];

  const isVideoAsset = currentVersion?.mimeType?.startsWith('video/');
  const isImageAsset = currentVersion?.mimeType?.startsWith('image/');

  const { data: comments = [] } = useQuery<CommentWithUser[]>({
    queryKey: ['comments', currentVersion?.id],
    queryFn: async () => {
      const response = await apiRequest('GET', `/asset-versions/${currentVersion?.id}/comments`);
      return response.json();
    },
    enabled: !!currentVersion?.id,
  });

  const updateAssetMutation = useMutation({
    mutationFn: async (data: { workflowStatus?: WorkflowStatus }) => {
      const response = await api.updateAsset(assetId!, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_ASSETS, assetId] });
      queryClient.invalidateQueries({ queryKey: [API_ASSETS] });
      toast({ title: "Success", description: "Asset updated successfully!" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteAssetMutation = useMutation({
    mutationFn: () => api.deleteAsset(assetId!),
    onSuccess: () => {
      toast({ title: "Asset Deleted", description: "The asset has been successfully deleted." });
      queryClient.invalidateQueries({ queryKey: [API_ASSETS] });
      setLocation("/");
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: `Failed to delete asset: ${error.message}`, variant: "destructive" });
      setIsDeleteDialogOpen(false);
    },
  });


  // Inline video comment mutation
  const inlineCommentMutation = useMutation({
    mutationFn: async ({ content, videoTimestamp, xCoord, yCoord }: { content: string, videoTimestamp?: number, xCoord?: number, yCoord?: number }) => {
      if (!currentVersion?.id) throw new Error("No asset version selected");
      const response = await apiRequest('POST', `/asset-versions/${currentVersion.id}/comments`, {
        content,
        videoTimestamp: videoTimestamp?.toString(),
        xCoord,
        yCoord
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['comments', currentVersion?.id || selectedVersionId] });
      toast({ title: 'Comment added', description: 'Your feedback has been posted.' });
    },
    onError: (error: Error) => {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    },
  });

  const handleWorkflowStatusUpdate = (workflowStatus: WorkflowStatus) => {
    trackWorkflowStatusChange(assetId!, asset?.workflowStatus || 'unknown', workflowStatus);
    updateAssetMutation.mutate({ workflowStatus });
  };

  const handleDeleteAsset = () => setIsDeleteDialogOpen(true);

  const canDelete = user?.role === 'owner' || user?.role === 'admin' || user?.id === asset?.uploaderId;

  if (isLoading) {
    return (
      <Layout maxWidth="full">
        <div className="animate-pulse space-y-8">
          <div className="h-8 bg-muted rounded-full w-48"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 h-[600px] bg-muted/50 rounded-lg"></div>
            <div className="space-y-6">
              <div className="h-40 bg-muted/50 rounded-lg"></div>
              <div className="h-60 bg-muted/50 rounded-lg"></div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const isAccessDenied = error || (asset && user?.teamId && asset.teamId !== user.teamId);

  if (isAccessDenied) {
    return (
      <Layout maxWidth="full">
        <div className="flex items-center justify-center min-h-[60vh] py-12 px-4">
          <div className="max-w-md w-full p-8 text-center bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.05)]">
            <div className="w-20 h-20 bg-amber-50 dark:bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
              <Lock className="h-10 w-10 text-amber-500" />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-3 tracking-tight">Access Restricted</h3>
            <p className="text-[15px] font-medium text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
              You don't have permission to view this asset. It might belong to another team or have restricted access settings.
            </p>
            <Button onClick={() => setLocation("/")} className="w-full h-12 rounded-xl font-bold shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all">
              <ArrowLeft className="mr-2 h-5 w-5" /> Return to Dashboard
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  if (!asset) {
    return (
      <Layout maxWidth="6xl">
        <div className="p-12 text-center bg-card rounded-lg border shadow-lg">
          <Info className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">Asset not found</h3>
          <p className="text-muted-foreground mb-6">The asset might have been moved or deleted.</p>
          <Button variant="outline" onClick={() => setLocation("/")} className="rounded-lg h-12 px-8">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout maxWidth="full">
      {/* <PageHeader
        title={asset.title}
        description={asset.description || "View and manage asset versions and feedback."}
      /> */}

      <div className="pb-20">

        {sortedVersions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto"
          >
            <div className="p-6 sm:p-12 bg-card rounded-lg border shadow-lg text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                <FileText className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground/30" />
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold text-foreground mb-2">No versions found</h3>
              <p className="text-muted-foreground mb-8 text-sm sm:text-base max-w-sm mx-auto">Upload a version to start collaborating.</p>
              <Button onClick={() => setIsUploadDialogOpen(true)} className="h-10 sm:h-12 rounded-lg px-6 sm:px-8 font-semibold shadow-lg">
                <UploadIcon className="mr-2 h-4 w-4" /> Upload First Version
              </Button>
            </div>
          </motion.div>
        ) : (
            <div className="flex flex-col lg:grid lg:grid-cols-12 gap-4 sm:gap-8 max-w-8xl mx-auto items-start">
              {/* Main Stage (Viewer) */}
              <div className="lg:col-span-8 w-full space-y-4 sm:space-y-8 order-1">


                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="group bg-card rounded-lg border border-border shadow-xl px-4 sm:px-6 py-4 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 relative overflow-hidden"
                >
                  {/* DESIGNER FILLER: The Glass Mesh & Constellation */}
                  <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
                    {/* 1. Primary Mesh Glow */}
                    <div className="absolute -right-20 -top-20 w-80 h-80 bg-blue-500/15 rounded-full blur-[100px] opacity-40 group-hover:opacity-60 transition-opacity duration-1000" />
                    <div className="absolute -right-10 top-10 w-40 h-40 bg-sky-400/10 rounded-full blur-[60px]" />

                    {/* 2. Technical Dot Grid */}
                    <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_left,white,transparent)]">
                      <svg width="100%" height="100%"><defs><pattern id="header-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#header-grid)" /></svg>
                    </div>

                    {/* 3. The Icon Triptych (Parallax constellation) */}
                    <div className="absolute right-8 top-1/2 -translate-y-1/2 flex items-center gap-12 opacity-15 text-blue-500/40">
                      <Box className="w-16 h-16 -rotate-12 group-hover:translate-y-[-10px] group-hover:rotate-0 transition-all duration-1000" />
                      <Zap className="w-24 h-24 rotate-12 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 delay-75" />
                      <Play className="w-12 h-12 rotate-45 group-hover:translate-x-4 group-hover:-rotate-12 transition-all duration-1000 delay-150" />
                    </div>
                  </div>

                  <div className="w-full sm:w-auto overflow-hidden relative z-10">
                    <AssetHeader asset={asset} version={currentVersion as any} onDelete={handleDeleteAsset} canDelete={canDelete} />
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0 hide-scrollbar snap-x relative z-10">
                      <TooltipProvider>
                        {isImageAsset && (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="inline-block">
                              <Button
                                variant={isPinMode ? "default" : "outline"}
                                size="sm"
                                disabled={!hasFeature('advancedMetadata')}
                                className={cn(
                                  "h-9 rounded-lg px-4 font-semibold border-2 transition-all duration-300",
                                  isPinMode ? "bg-primary border-primary shadow-lg text-primary-foreground" : "bg-card border-border text-muted-foreground",
                                  !hasFeature('advancedMetadata') && "opacity-50 cursor-not-allowed"
                                )}
                                onClick={() => {
                                  if (!hasFeature('advancedMetadata')) {
                                    toast({ title: "Pro Feature", description: "Annotation is available on Pro plans." });
                                    return;
                                  }
                                  setIsPinMode(!isPinMode);
                                  if (!isPinMode) setPendingCommentCoords(null);
                                }}
                              >
                                {hasFeature('advancedMetadata') ? (
                                  <Pin className={cn("h-4 w-4 mr-2", isPinMode && "animate-bounce")} />
                                ) : (
                                  <Lock className="h-4 w-4 mr-2" />
                                )}
                                {isPinMode ? "Click to Pin" : (
                                  <><span className="hidden lg:inline ml-1.5">Annotate</span></>
                                )}
                              </Button>
                            </div>
                          </TooltipTrigger>
                          {!hasFeature('advancedMetadata') && (
                            <TooltipContent className="p-3 max-w-[200px] bg-popover border text-popover-foreground shadow-xl rounded-lg">
                              <p className="text-xs font-semibold mb-1 flex items-center gap-1.5 uppercase tracking-tight">
                                <Lock className="h-3 w-3 text-warning" /> Advanced Feature
                              </p>
                              <p className="text-[11px] text-muted-foreground/60 font-medium leading-relaxed mb-2">
                                Visual annotations are a Pro feature. Upgrade to unlock precise feedback.
                              </p>
                              <Link href="/billing">
                                <button className="text-sm font-bold text-primary uppercase hover:underline">Upgrade Now →</button>
                              </Link>
                            </TooltipContent>
                          )}
                        </Tooltip>
                        )}

                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="inline-block">
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={!hasFeature('advancedMetadata')}
                                className={cn(
                                  "h-9 rounded-lg px-4 font-semibold border-2 transition-all duration-300",
                                  isPinMode ? "bg-primary border-primary shadow-lg text-primary-foreground" : "bg-card border-border text-muted-foreground",
                                )}
                                onClick={() => {
                                  if (!hasFeature('advancedMetadata')) {
                                    toast({ title: "Pro Feature", description: "Version comparison is available on Pro plans." });
                                    return;
                                  }
                                  if (sortedVersions.length >= 2) {
                                     trackVersionCompare(assetId!, sortedVersions[0].id, sortedVersions[1].id);
                                    setSelectedVersionId(sortedVersions[0].id);
                                    setCompareVersionId(sortedVersions[1].id);
                                  } else {
                                    toast({
                                      title: "Cannot Compare",
                                      description: "At least two versions are needed for comparison.",
                                      variant: "destructive"
                                    });
                                  }
                                }}
                              >
                                {!hasFeature('advancedMetadata') ? (
                                  <Lock className="h-4 w-4 mr-2" />
                                ) : (
                                  <GitCompare className="h-4 w-4" />
                                )}
                              <span className="hidden lg:inline ml-1.5">Compare</span>
                              </Button>
                            </div>
                          </TooltipTrigger>
                          {!hasFeature('advancedMetadata') && (
                            <TooltipContent className="p-3 max-w-[200px] bg-popover border text-popover-foreground shadow-xl rounded-lg">
                              <p className="text-xs font-semibold mb-1 flex items-center gap-1.5 uppercase tracking-tight">
                                <Lock className="h-3 w-3 text-warning/80" /> Advanced Feature
                              </p>
                              <p className="text-[11px] text-muted-foreground font-medium leading-relaxed mb-2">
                                Side-by-side version comparison is limited to Pro plans.
                              </p>
                              <Link href="/billing">
                                <button className="text-sm font-bold text-primary uppercase hover:underline">Upgrade Now →</button>
                              </Link>
                            </TooltipContent>
                          )}
                        </Tooltip>

                      {currentVersion && (
                        <ShareDialog
                          assetVersionId={currentVersion.id}
                          trigger={
                            <Button
                              variant="outline"
                              size="sm"
                              className={cn(
                                "h-9 rounded-lg px-4 font-semibold border-2 transition-all duration-300",
                                isPinMode ? "bg-primary border-primary shadow-lg text-primary-foreground" : "bg-card border-border text-muted-foreground",
                              )}
                            >
                              <Share2 className="h-4 w-4" />
                              <span className="hidden lg:inline ml-1.5">Share</span>
                            </Button>
                          }
                        />
                      )}

                    {canDelete && (
                      <Button
                        variant="outline"
                        size="sm"
                        className={cn(
                          "h-9 rounded-lg px-4 font-semibold border-2 transition-all duration-300",
                          isPinMode ? "bg-primary border-primary shadow-lg text-primary-foreground" : "bg-card border-border text-muted-foreground",
                        )}
                        onClick={() => setIsEditDialogOpen(true)}
                      >
                        <Edit className="h-4 w-4" />
                        <span className="hidden lg:inline ml-1.5">Edit</span>
                      </Button>
                    )}

                      <Button
                        variant="outline"
                        size="sm"
                        className={cn(
                          "h-9 rounded-lg px-4 font-semibold border-2 transition-all duration-300",
                          isPinMode ? "bg-primary border-primary shadow-lg text-primary-foreground" : "bg-card border-border text-muted-foreground",
                        )}
                        onClick={() => setIsUploadDialogOpen(true)}
                      >
                      <UploadIcon className="h-4 w-4" />
                      <span className="hidden lg:inline ml-1.5">New</span>
                      </Button>
                      </TooltipProvider>
                    </div>
                </motion.div>

                {/* Mobile Details Drawer (Now Between Header and Viewer) */}
                <div className="block lg:hidden w-full">
                  <Sheet>
                    <SheetTrigger asChild>
                      <Button variant="outline" className="w-full h-12 rounded-2xl border-slate-200 dark:border-slate-800 bg-background/80 dark:bg-slate-900/50 backdrop-blur-xl text-foreground shadow-lg flex items-center justify-center gap-2 font-bold tracking-tight hover:scale-[1.01] active:scale-[0.99] transition-all">
                        <Info className="h-4 w-4 text-primary" />
                        View Details & Workflow
                      </Button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="h-[90vh] rounded-t-[2.5rem] border-t border-slate-200 dark:border-slate-800 bg-background/95 backdrop-blur-xl overflow-y-auto px-5 py-8 pb-12 sm:px-8 shadow-2xl">
                      <SheetHeader className="mb-8 items-start text-left">
                        <SheetTitle className="text-2xl font-bold tracking-tight">Details & Workflow</SheetTitle>
                      </SheetHeader>
                      <div className="space-y-6">
                        <AssetSidebar
                          asset={asset}
                          onWorkflowStatusUpdate={handleWorkflowStatusUpdate}
                          isUpdating={updateAssetMutation.isPending}
                        />
                        <AssetInfo asset={asset} version={currentVersion as any} />
                        <VersionHistory
                          versions={sortedVersions as any}
                          currentVersionId={selectedVersionId!}
                          onVersionSelect={setSelectedVersionId}
                          onCompareSelect={setCompareVersionId}
                        />
                      </div>
                    </SheetContent>
                  </Sheet>
                </div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-card rounded-lg border shadow-lg overflow-hidden"
                >
                  <div className="p-1 min-h-[300px] sm:min-h-[500px] flex items-center justify-center bg-muted/10 relative overflow-hidden">
                    <AssetViewer
                      version={currentVersion as any}
                      comments={comments as any}
                      onPinClick={(x, y) => {
                        setPendingCommentCoords({ x, y });
                        setIsPinMode(false);
                      }}
                      activeCommentId={activeCommentId}
                      pendingCoords={pendingCommentCoords}
                      isPinMode={isPinMode}
                      onAddComment={(time) => {
                        setCurrentVideoTime(time);
                        setPendingCommentCoords(null);
                        setActiveCommentId(null);
                      }}
                      onSubmitInlineComment={(timeOrX, contentOrY, content) => {
                        if (typeof contentOrY === 'string') {
                          inlineCommentMutation.mutate({ content: contentOrY, videoTimestamp: timeOrX });
                          setCurrentVideoTime(null);
                        } else if (content) {
                          inlineCommentMutation.mutate({ content, xCoord: timeOrX, yCoord: contentOrY });
                          setPendingCommentCoords(null);
                        }
                      }}
                      onCancelPin={() => setPendingCommentCoords(null)}
                    />
                  </div>
                </motion.div>
              </div>

              {/* Sidebar Stage (Desktop Variant) */}
              <div className="hidden lg:block lg:col-span-4 w-full order-2 lg:order-2 lg:row-span-2 space-y-4 sm:space-y-6">
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 }}
                  className="space-y-6 lg:sticky lg:top-24"
                >
                  <AssetSidebar
                    asset={asset}
                    onWorkflowStatusUpdate={handleWorkflowStatusUpdate}
                    isUpdating={updateAssetMutation.isPending}
                  />
                  <AssetInfo asset={asset} version={currentVersion as any} />
                  <VersionHistory
                    versions={sortedVersions as any}
                    currentVersionId={selectedVersionId!}
                    onVersionSelect={setSelectedVersionId}
                    onCompareSelect={setCompareVersionId}
                  />
                </motion.div>
              </div>

              {/* Comments Stage */}
              <div id="comments-section-wrapper" className="lg:col-span-8 w-full order-3 lg:order-3">
                <CommentSection
                  assetVersionId={currentVersion!.id}
                  comments={comments}
                  pendingCoords={pendingCommentCoords}
                  onClearCoords={() => setPendingCommentCoords(null)}
                  videoTimestamp={currentVideoTime}
                  onClearTimestamp={() => setCurrentVideoTime(null)}
                  onSeek={setActiveCommentId}
                />
              </div>
            </div>
        )}
      </div>

      <UploadVersionDialog
        isOpen={isUploadDialogOpen}
        onClose={() => setIsUploadDialogOpen(false)}
        assetId={assetId!}
        currentVersionId={sortedVersions[0]?.id}
        currentVersionNumber={parseInt(sortedVersions[0]?.version || "0")}
      />

      <EditAssetDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        asset={asset as any}
        currentVersion={currentVersion as any}
      />

      <VersionCompareViewer
        versionA={sortedVersions.find(v => v.id === selectedVersionId)}
        versionB={sortedVersions.find(v => v.id === compareVersionId)}
        isOpen={!!compareVersionId}
        onClose={() => setCompareVersionId(null)}
      />

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <motion.div>
          <AlertDialogContent className="rounded-lg border p-8">
            <AlertDialogHeader>
              <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center mb-4">
                <Trash2 className="h-6 w-6 text-destructive" />
              </div>
              <AlertDialogTitle className="text-2xl font-semibold text-foreground">Delete Asset?</AlertDialogTitle>
              <AlertDialogDescription className="text-muted-foreground text-base">
                This will permanently delete "{asset.title}" and all its versions. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="mt-8 gap-3">
              <AlertDialogCancel className="h-12 rounded-lg font-semibold px-6">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteAssetMutation.mutate()}
                variant="destructive"
                className="h-12 rounded-lg font-semibold px-6"
              >
                Delete Permanently
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </motion.div>
      </AlertDialog>
    </Layout>
  );
}
