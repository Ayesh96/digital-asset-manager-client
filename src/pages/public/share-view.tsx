import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { zodResolver } from "@hookform/resolvers/zod";
import { PublicShareInfo, WorkflowStatus } from "@shared/schema";
import { AnimatePresence, motion } from "framer-motion";
import {
    AlertCircle,
    Loader2, Lock
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useParams } from "wouter";
import { z } from "zod";
import { CommentSection } from "@/components/assets/comment-section";
import { PublicShareHeader } from "@/components/public-share/header";
import { PublicAssetPreview } from "@/components/public-share/asset-preview";
import { PublicShareSidebar } from "@/components/public-share/sidebar";
import { GuestIdentityDialog, StatusConfirmDialog } from "@/components/public-share/dialogs";
import { Sheet, SheetContent } from "@/components/ui/sheet";

export default function PublicShareView() {
    const { token } = useParams<{ token: string }>();
    const { toast } = useToast();
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<PublicShareInfo | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [passwordRequired, setPasswordRequired] = useState(false);
    const [downloading, setDownloading] = useState(false);
    const [comments, setComments] = useState<any[]>([]);
    const [workflowStatus, setWorkflowStatus] = useState<WorkflowStatus | null>(null);
    const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth >= 1280);
    const [pendingCommentCoords, setPendingCommentCoords] = useState<{ x: number; y: number } | null>(null);
    const [isPinMode, setIsPinMode] = useState(false);
    const [currentVideoTime, setCurrentVideoTime] = useState<number | null>(null);
    const [activeCommentId, setActiveCommentId] = useState<string | null>(null);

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

    // Verification state
    const [verifiedToken, setVerifiedToken] = useState<string | null>(null);
    const [guestName, setGuestName] = useState<string | null>(localStorage.getItem('guestName'));
    const [isIdentifying, setIsIdentifying] = useState(false);

    // Status update confirmation state
    const [pendingStatusUpdate, setPendingStatusUpdate] = useState<WorkflowStatus | null>(null);

    const scrollRef = useRef<HTMLDivElement>(null);

    const passwordFormSchema = z.object({
        password: z.string().min(1, "Password is required"),
    });

    const indentifyFormSchema = z.object({
        name: z.string().min(2, "Name must be at least 2 characters"),
    });

    const passwordForm = useForm<z.infer<typeof passwordFormSchema>>({
        resolver: zodResolver(passwordFormSchema),
        defaultValues: { password: "" },
    });

    const identifyForm = useForm<z.infer<typeof indentifyFormSchema>>({
        resolver: zodResolver(indentifyFormSchema),
        defaultValues: { name: guestName || "" },
    });

    useEffect(() => {
        if (token) {
            loadShareInfo();
        }
    }, [token]);

    useEffect(() => {
        if (token && !loading && (verifiedToken || !passwordRequired)) {
            loadComments();
        }
    }, [token, verifiedToken, passwordRequired, loading]);

    useEffect(() => {
        if (data?.teamName) {
            document.title = `${data.teamName} | Digital Asset Manager`;
        }
    }, [data]);

    const loadComments = async () => {
        try {
            const commentsData = await api.getCommentsByToken(token!);
            setComments(commentsData);
        } catch (e) {
            console.error("Failed to load comments:", e);
        }
    };



    const loadShareInfo = async () => {
        try {
            const info = await api.getPublicShareInfo(token!);
            setData(info);

            if (info.isPasswordProtected) {
                setPasswordRequired(true);
            }

            if (info.assetVersion?.asset) {
                setWorkflowStatus(info.assetVersion.asset.workflowStatus);
            }
        } catch (e: any) {
            console.error(e);
            if (e.status === 410) {
                setError("This link has expired.");
            } else if (e.status === 404) {
                setError("Link not found.");
            } else {
                setError("Failed to load content.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordSubmit = async (values: z.infer<typeof passwordFormSchema>) => {
        try {
            const res = await api.verifySharePassword(token!, values.password);
            if (res.accessToken) {
                setVerifiedToken(res.accessToken);
                setPasswordRequired(false);
            } else {
                passwordForm.setError("password", { message: "Invalid password" });
            }
        } catch (e) {
            passwordForm.setError("password", { message: "Invalid password" });
        }
    };

    const handleDownload = async () => {
        try {
            setDownloading(true);
            let query = "?action=download";
            if (verifiedToken) {
                query += `&token=${encodeURIComponent(verifiedToken)}`;
            }

            const envUrl = import.meta.env.VITE_BASE_URL;
            const baseUrl = envUrl ? (envUrl.endsWith('/') ? envUrl.slice(0, -1) : envUrl) : '/api';
            const url = `${baseUrl}/public/${token}/content${query}`;

            window.location.href = url;

        } catch (e) {
            console.error(e);
        } finally {
            setDownloading(false);
        }
    };

    const handleIdentify = (values: z.infer<typeof indentifyFormSchema>) => {
        localStorage.setItem('guestName', values.name);
        setGuestName(values.name);
        setIsIdentifying(false);
        toast({
            title: `Welcome, ${values.name}!`,
            description: "You can now participate in the discussion.",
        });
    };

    const confirmStatusUpdate = async () => {
        if (!pendingStatusUpdate) return;

        try {
            const updatedAsset = await api.updateAssetStatus(token!, pendingStatusUpdate);
            setWorkflowStatus(updatedAsset.workflowStatus);
            toast({
                title: "Status updated",
                description: `Asset marked as ${pendingStatusUpdate.replace('-', ' ')}.`,
            });
        } catch (e) {
            console.error("Failed to update status:", e);
            toast({
                title: "Error",
                description: "Failed to update asset status.",
                variant: "destructive",
            });
        } finally {
            setPendingStatusUpdate(null);
        }
    };

    const handlePinClick = (x: number, y: number) => {
        setPendingCommentCoords({ x, y });
        setIsPinMode(false); // Disable tool after drop
    };

    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-10 w-10 animate-spin text-primary/60" />
                    <p className="text-sm font-medium text-muted-foreground animate-pulse">Loading collaboration portal...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex h-screen items-center justify-center bg-slate-50 p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="max-w-md w-full"
                >
                    <Alert variant="destructive" className="border-2 border-destructive/10 shadow-xl shadow-destructive/10 bg-card">
                        <AlertCircle className="h-5 w-5" />
                        <AlertTitle className="text-lg font-semibold">Access Denied</AlertTitle>
                        <AlertDescription className="text-base mt-2">{error}</AlertDescription>
                        <Button variant="outline" className="mt-4 w-full" onClick={() => window.location.reload()}>Try Again</Button>
                    </Alert>
                </motion.div>
            </div>
        );
    }

    const branding = data?.brandingConfig;
    const primaryColor = branding?.primaryColor || "#3b82f6";
    const assetVersion = data?.assetVersion;
    const asset = assetVersion?.asset;

    if (passwordRequired && !verifiedToken) {
        const logoUrl = data?.brandingConfig?.logoUrl;
        const baseUrl = import.meta.env.VITE_ASSET_URL || "";
        const displayLogoUrl = logoUrl
            ? logoUrl.startsWith("http")
                ? logoUrl
                : baseUrl + logoUrl
            : null;

        return (
            <div className="h-screen flex flex-col bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-50 via-white to-slate-100 overflow-hidden">
                <style>
                    {`
                        :root {
                            --primary: ${primaryColor};
                            --primary-rgb: ${primaryColor.startsWith('#') ? '59, 130, 246' : '59, 130, 246'}; /* Better to calculate but 59, 130, 246 is a good fallback */
                        }
                    `}
                </style>

                <div className="flex-1 flex items-center justify-center p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-full max-w-md"
                    >
                        <div className="text-center mb-8">
                            <motion.div
                                initial={{ y: -20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                                className="inline-flex items-center justify-center p-4 bg-white rounded-3xl shadow-2xl shadow-primary/10 mb-6"
                            >
                                {displayLogoUrl ? (
                                    <img src={displayLogoUrl} alt={data?.teamName || "Team logo"} className="h-16 w-16 object-contain" />
                                ) : (
                                    <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center">
                                        <Lock className="h-8 w-8 text-primary" />
                                    </div>
                                )}
                            </motion.div>
                            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Access Secure Asset</h1>
                            <p className="text-slate-500 mt-2 font-medium">
                                {data?.teamName ? `Protected by ${data.teamName}` : "This space is password protected"}
                            </p>
                        </div>

                        <Card className="border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] overflow-hidden rounded-[2.5rem] bg-white/90 backdrop-blur-xl border border-white">
                            <CardContent className="p-8 sm:p-12">
                                <Form {...passwordForm}>
                                    <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)} className="space-y-8">
                                        <FormField
                                            control={passwordForm.control}
                                            name="password"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormControl>
                                                        <div className="space-y-4">
                                                            <div className="flex justify-between items-center px-1">
                                                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Enter Access Code</span>
                                                            </div>
                                                            <Input
                                                                id="password-input"
                                                                type="password"
                                                                placeholder="••••••••"
                                                                className="h-16 text-center text-3xl font-bold tracking-[0.5em] border-2 border-slate-100 rounded-2xl focus:border-primary/30 focus:ring-4 focus:ring-primary/5 transition-all bg-slate-50/50"
                                                                {...field}
                                                            />
                                                        </div>
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <Button id="unlock-button" type="submit" className="w-full h-16 text-lg font-bold rounded-2xl shadow-xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-[0.98] bg-primary text-primary-foreground">
                                            Unlock Content
                                        </Button>
                                    </form>
                                </Form>
                            </CardContent>
                        </Card>

                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.5 }}
                            className="text-center mt-10 text-xs text-slate-400 font-bold uppercase tracking-[0.2em]"
                        >
                            Secure End-to-End Collaboration
                        </motion.p>
                    </motion.div>
                </div>

                <footer className="p-8 text-center">
                    <div className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.3em] flex items-center justify-center gap-3">
                        Powered by <span className="text-slate-400">Digital Asset Manager</span> <div className="w-1 h-1 rounded-full bg-slate-200" /> Secure Link v2.0
                    </div>
                </footer>
            </div>
        );
    }
    const isImageAsset = assetVersion?.mimeType?.startsWith('image/');

    const envUrl = import.meta.env.VITE_BASE_URL;
    const baseApiUrl = envUrl ? (envUrl.endsWith('/') ? envUrl.slice(0, -1) : envUrl) : '/api';
    let contentUrl = `${baseApiUrl}/public/${token}/content`;
    if (verifiedToken) {
        contentUrl += `?token=${encodeURIComponent(verifiedToken)}`;
    }

    return (
        <div className="h-screen bg-background flex flex-col overflow-hidden font-sans text-foreground">
            <style>
                {`
                    :root {
                        --primary: ${primaryColor};
                    }
                `}
            </style>

            <GuestIdentityDialog
                open={isIdentifying}
                onOpenChange={setIsIdentifying}
                form={identifyForm}
                onSubmit={handleIdentify}
            />

            <StatusConfirmDialog
                pendingStatus={pendingStatusUpdate}
                onClose={() => setPendingStatusUpdate(null)}
                onConfirm={confirmStatusUpdate}
            />

            <PublicShareHeader
                brandingConfig={branding}
                teamName={data?.teamName}
                enableCommenting={data?.enableCommenting}
                downloadable={data?.downloadable}
                isPinMode={isPinMode}
                guestName={guestName}
                isImageAsset={!!isImageAsset}
                onTogglePinMode={() => {
                    setIsPinMode(!isPinMode);
                    if (!isPinMode) setPendingCommentCoords(null);
                }}
                onDownload={handleDownload}
                isDownloading={downloading}
                isSidebarOpen={isSidebarOpen}
                onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
                onIdentify={() => setIsIdentifying(true)}
            />

            <div className="flex flex-1 overflow-hidden relative">
                {/* Main Content Area */}
                <main className="flex-1 overflow-y-auto bg-muted/20 relative flex flex-col" ref={scrollRef}>
                    <div className="max-w-8xl mx-auto w-full p-4 sm:p-8 flex-1 flex flex-col">
                        <PublicAssetPreview
                            assetVersion={assetVersion}
                            contentUrl={contentUrl}
                            comments={comments}
                            pendingCoords={pendingCommentCoords}
                            isPinMode={isPinMode}
                            onPinClick={handlePinClick}
                            publicToken={token}
                            verifiedToken={verifiedToken}
                            onDownload={handleDownload}
                            onAddComment={(time) => {
                                if (!guestName) {
                                    setIsIdentifying(true);
                                    return;
                                }
                                setCurrentVideoTime(time);
                                setPendingCommentCoords(null);
                                setActiveCommentId(null);
                            }}
                            onSubmitInlineComment={async (timeOrX, contentOrY, content) => {
                                if (!guestName) {
                                    setIsIdentifying(true);
                                    return;
                                }
                                try {
                                    if (typeof contentOrY === 'string') {
                                        await api.addGuestComment(token!, {
                                            guestName,
                                            content: contentOrY,
                                            videoTimestamp: timeOrX.toString()
                                        });
                                    } else {
                                        await api.addGuestComment(token!, {
                                            guestName,
                                            content: content!,
                                            xCoord: timeOrX,
                                            yCoord: contentOrY
                                        });
                                    }
                                    setPendingCommentCoords(null);
                                    setCurrentVideoTime(null);
                                    await loadComments();
                                    toast({ title: 'Comment added', description: 'Your feedback has been posted.' });
                                } catch (e: any) {
                                    toast({ title: 'Error', description: e.message || 'Failed to post comment.', variant: 'destructive' });
                                }
                            }}
                            onCancelPin={() => setPendingCommentCoords(null)}
                            currentVideoTime={currentVideoTime}
                            activeCommentId={activeCommentId}
                        />

                        {/* Comments Section Below Image */}
                        {data?.enableCommenting && assetVersion && (
                            <div id="public-comments-section">
                                <CommentSection
                                    assetVersionId={assetVersion.id}
                                    comments={comments}
                                    onCommentAdded={loadComments}
                                    publicToken={token}
                                    guestName={guestName}
                                    pendingCoords={pendingCommentCoords}
                                    onClearCoords={() => setPendingCommentCoords(null)}
                                    onIdentify={() => setIsIdentifying(true)}
                                    isIdentifying={isIdentifying}
                                    videoTimestamp={currentVideoTime}
                                    onClearTimestamp={() => setCurrentVideoTime(null)}
                                    onSeek={setActiveCommentId}
                                    isLocked={workflowStatus === WorkflowStatus.Approved}
                                />
                            </div>
                        )}
                    </div>
                </main>

                {/* Desktop Sidebar */}
                <div className="hidden lg:block">
                    <AnimatePresence>
                        {isSidebarOpen && (
                            <PublicShareSidebar
                                isOpen={isSidebarOpen}
                                onClose={() => setIsSidebarOpen(false)}
                                asset={asset}
                                assetVersion={assetVersion}
                                workflowStatus={workflowStatus}
                                enableReview={data?.enableReview}
                                onUpdateStatus={setPendingStatusUpdate}
                            />
                        )}
                    </AnimatePresence>
                </div>

                {/* Mobile Sidebar (Sheet) */}
                <Sheet open={isSidebarOpen && window.innerWidth < 1024} onOpenChange={setIsSidebarOpen}>
                    <SheetContent side="bottom" className="h-[90vh] p-0 rounded-t-[2.5rem] overflow-hidden">
                        <PublicShareSidebar
                            isOpen={true}
                            onClose={() => setIsSidebarOpen(false)}
                            asset={asset}
                            assetVersion={assetVersion}
                            workflowStatus={workflowStatus}
                            enableReview={data?.enableReview}
                            onUpdateStatus={setPendingStatusUpdate}
                        />
                    </SheetContent>
                </Sheet>
            </div>

            <footer className="h-10 bg-background border-t flex items-center justify-center px-6 shrink-0 relative z-50">
                <div className="text-sm font-semibold text-muted-foreground/40 uppercase tracking-tighter flex items-center gap-2">
                    &copy; {new Date().getFullYear()} Digital Asset Manager <Separator orientation="vertical" className="h-2" /> Secure Collaboration Space
                </div>
            </footer>
        </div>
    );
}

