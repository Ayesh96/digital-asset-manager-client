import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Copy, Share2, Loader2, Check } from "lucide-react";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { CalendarIcon } from "lucide-react";

interface ShareDialogProps {
  assetVersionId: string; // Changed from assetId to assetVersionId
  trigger?: React.ReactNode;
}

import { useSubscription } from "@/hooks/use-subscription";
import { Link } from "wouter";
import { Lock } from "lucide-react";
import { useAnalytics } from "@/hooks/use-analytics";

export function ShareDialog({ assetVersionId, trigger }: ShareDialogProps) { // Changed assetId to assetVersionId
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
    const { trackShare } = useAnalytics();
  
    const { hasFeature } = useSubscription();
    const canUsePassword = hasFeature('passwordProtectedShares');
    const canUseExpiry = hasFeature('shareLinkExpiry');

  // Form states
  const [password, setPassword] = useState("");
  const [enablePassword, setEnablePassword] = useState(false);
  const [expiresAt, setExpiresAt] = useState<Date | undefined>(undefined);
  const [enableExpiration, setEnableExpiration] = useState(false);
  const [downloadable, setDownloadable] = useState(true);
  const [enableCommenting, setEnableCommenting] = useState(true);
  const [enableReview, setEnableReview] = useState(true);

  const { toast } = useToast();

  const handleCreateLink = async () => {
      // Check features again just in case (though UI should handle it)
      if (enablePassword && !canUsePassword) {
          toast({ title: "Feature Restricted", description: "Password protection is a Pro feature.", variant: "destructive" });
          return;
      }
      if (enableExpiration && !canUseExpiry) {
          toast({ title: "Feature Restricted", description: "Link expiration is a Pro feature.", variant: "destructive" });
          return;
      }

    try {
      setIsLoading(true);
      const data: { password?: string; expiresAt?: string; downloadable?: boolean; enableCommenting?: boolean; enableReview?: boolean } = {
        downloadable,
        enableCommenting,
        enableReview
      };

      if (enablePassword && password) {
          data.password = password;
      }
      if (enableExpiration && expiresAt) {
          data.expiresAt = expiresAt.toISOString();
      }

      const result = await api.createShareLink(assetVersionId, data); // Changed assetId to assetVersionId

        trackShare(assetVersionId);

      // Construct full URL
      const link = `${window.location.origin}/share-public/${result.token}`;
      setGeneratedLink(link);
      toast({
          title: "Link Created",
          description: "Your share link is ready.",
      });
    } catch (error) {
      toast({
          title: "Error",
          description: "Failed to create share link.",
          variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = () => {
      if (generatedLink) {
          navigator.clipboard.writeText(generatedLink);
          setIsCopied(true);
          toast({ title: "Copied to clipboard" });
          setTimeout(() => setIsCopied(false), 2000);
      }
  };

  const resetState = (open: boolean) => {
      setIsOpen(open);
      if (!open) {
          setGeneratedLink(null);
          setPassword("");
          setEnablePassword(false);
          setExpiresAt(undefined);
          setEnableExpiration(false);
          setDownloadable(true);
      }
  }

  return (
    <Dialog open={isOpen} onOpenChange={resetState}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        )}
      </DialogTrigger>
          <DialogContent className="w-full sm:w-full sm:max-w-md p-0 overflow-hidden bg-card backdrop-blur-xl group !bottom-0 !top-[auto] !translate-y-0 !rounded-b-none !rounded-t-[2rem] sm:!bottom-[auto] sm:!top-[50%] sm:!-translate-y-1/2 sm:!rounded-[2.5rem] !mb-0 border-x-0 border-b-0 sm:border border-slate-200 dark:border-slate-800 max-h-[90dvh] sm:max-h-[85vh] !data-[state=open]:slide-in-from-bottom-full sm:!data-[state=open]:slide-in-from-top-[48%] shadow-2xl">

              {/* Mobile Grab Handle */}
              <div className="w-full flex justify-center pt-3 pb-1 sm:hidden absolute top-0 left-0 z-50">
                  <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full" />
              </div>

              {/* DESIGNER FILLER BACKGROUND */}
              <div className="absolute inset-0 pointer-events-none select-none overflow-hidden z-0">
                  <div className="absolute -left-20 -top-20 w-80 h-80 bg-blue-500/20 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
                  <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
                      <svg width="100%" height="100%"><defs><pattern id="share-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#share-grid)" /></svg>
                  </div>
                  <div className="absolute -right-4 top-20 flex flex-col items-center gap-12 text-blue-500 opacity-30">
                      <Share2 className="w-24 h-24 -rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700" />
                      <Check className="w-16 h-16 rotate-12 group-hover:-translate-y-4 group-hover:rotate-12 transition-all duration-1000 delay-75" />
                  </div>
              </div>

              {/* SECURE CONTENT LAYER */}
              <div className="relative z-10 w-full h-full flex flex-col">
                  <DialogHeader className="px-5 sm:px-8 pt-8 sm:pt-10 pb-4">
                      <DialogTitle className="text-xl sm:text-2xl font-bold text-foreground">Share Asset</DialogTitle>
                      <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
                          Create a public link to share this asset with others.
                      </DialogDescription>
                  </DialogHeader>

                  <div className="px-5 sm:px-8 pb-8 flex flex-col gap-4 overflow-y-auto max-h-[70dvh] sm:max-h-none">

        {!generatedLink ? (
            <div className="grid gap-4 py-4">
                {/* Password Protection */}
                <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                  <Label>Password Protection</Label>
                                  {!canUsePassword && (
                                      <div className="flex items-center gap-1 bg-amber-50 text-amber-600 text-sm px-1.5 py-0.5 rounded border border-amber-200 uppercase font-semibold tracking-wider">
                                          <Lock className="w-2.5 h-2.5" />
                                          Pro
                                      </div>
                                  )}
                              </div>
                        <div className="text-xs text-muted-foreground">Require a password to view</div>
                    </div>
                          {canUsePassword ? (
                              <Switch checked={enablePassword} onCheckedChange={setEnablePassword} />
                          ) : (
                              <Link href="/billing">
                                  <Button variant="secondary" size="sm" className="h-7 text-xs px-2">Upgrade</Button>
                              </Link>
                          )}
                </div>
                      {enablePassword && canUsePassword && (
                    <div className="ml-1">
                        <Input 
                            type="password" 
                            placeholder="Set a password" 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                )}

                {/* Expiration */}
                <div className="flex items-center justify-between mt-2">
                    <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                  <Label>Expiration Date</Label>
                                  {!canUseExpiry && (
                                      <div className="flex items-center gap-1 bg-amber-50 text-amber-600 text-sm px-1.5 py-0.5 rounded border border-amber-200 uppercase font-semibold tracking-wider">
                                          <Lock className="w-2.5 h-2.5" />
                                          Pro
                                      </div>
                                  )}
                              </div>
                         <div className="text-xs text-muted-foreground">Link expires automatically</div>
                    </div>
                          {canUseExpiry ? (
                              <Switch checked={enableExpiration} onCheckedChange={setEnableExpiration} />
                          ) : (
                              <Link href="/billing">
                                  <Button variant="secondary" size="sm" className="h-7 text-xs px-2">Upgrade</Button>
                              </Link>
                          )}
                </div>
                      {enableExpiration && canUseExpiry && (
                    <div className="ml-1">
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant={"outline"}
                                    className={cn(
                                        "w-full justify-start text-left font-normal",
                                        !expiresAt && "text-muted-foreground"
                                    )}
                                >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {expiresAt ? format(expiresAt, "PPP") : <span>Pick a date</span>}
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <Calendar
                                    mode="single"
                                    selected={expiresAt}
                                    onSelect={setExpiresAt}
                                    initialFocus
                                    disabled={(date) => date < new Date()}
                                />
                            </PopoverContent>
                        </Popover>
                    </div>
                )}

                              {/* Allow Download */}
                              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/50">
                    <div className="space-y-0.5">
                                      <Label className="text-sm font-bold text-foreground">Allow Download</Label>
                                      <div className="text-[11px] text-muted-foreground font-medium">Viewers can download original files.</div>
                    </div>
                    <Switch checked={downloadable} onCheckedChange={setDownloadable} />
                </div>

                              {/* Allow Comments */}
                              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/50">
                    <div className="space-y-0.5">
                                      <Label className="text-sm font-bold text-foreground">Allow Comments</Label>
                                      <div className="text-[11px] text-muted-foreground font-medium">Viewers can add feedback and tags.</div>
                    </div>
                    <Switch checked={enableCommenting} onCheckedChange={setEnableCommenting} />
                </div>

                              {/* Allow Reviews */}
                              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/50">
                    <div className="space-y-0.5">
                                      <Label className="text-sm font-bold text-foreground">Allow Reviews</Label>
                                      <div className="text-[11px] text-muted-foreground font-medium">Viewers can approve or reject.</div>
                    </div>
                    <Switch checked={enableReview} onCheckedChange={setEnableReview} />
                </div>
            </div>
        ) : (
                              <div className="flex flex-col gap-3 py-4">
                                  <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700">
                                      <Input id="link" defaultValue={generatedLink} readOnly className="flex-1 border-none bg-transparent shadow-none focus-visible:ring-0 font-medium text-sm" />
                                      <Button type="button" size="icon" className="h-10 w-10 shrink-0 rounded-xl bg-primary shadow-lg shadow-primary/20" onClick={copyToClipboard}>
                                          {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                                      </Button>
                                  </div>
                                  <p className="text-[11px] text-muted-foreground text-center font-medium">Link generated successfully. Anyone with this link can view the asset version.</p>
            </div>
        )}

                      {!generatedLink && (
                          <DialogFooter className="pt-2">
                              <Button type="button" onClick={handleCreateLink} disabled={isLoading} className="w-full h-12 rounded-2xl bg-primary shadow-xl shadow-primary/20 font-bold tracking-tight hover:scale-[1.02] active:scale-[0.98] transition-all">
                                  {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Share2 className="w-4 h-4 mr-2" />}
                                  Generate Secure Link
                              </Button>
                          </DialogFooter>
                      )}
                  </div>
              </div>
      </DialogContent>
    </Dialog>
  );
}
