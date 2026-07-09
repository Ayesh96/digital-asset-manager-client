import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { cn, getAssetUrl } from "@/lib/utils";
import { PageHeader } from "@/components/common/page-header";
import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, ExternalLink, Eye, Settings } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { ShareLink, AssetVersion, Asset } from "@shared/schema";
import { useSubscription } from "@/hooks/use-subscription";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { apiRequest } from "@/lib/queryClient";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, X } from "lucide-react";

type ShareLinkWithAssetVersion = ShareLink & { assetVersion: AssetVersion & { asset: Asset } };

export default function ShareManagement() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { hasFeature } = useSubscription();

  const { data: links, isLoading } = useQuery<ShareLinkWithAssetVersion[]>({
    queryKey: ["share-links"],
    queryFn: api.getTeamShareLinks,
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteShareLink,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["share-links"] });
      toast({
        title: "Link Revoked",
        description: "The share link has been deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to revoke link.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) =>
      api.updateShareLink(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["share-links"] });
      toast({
        title: "Settings Updated",
        description: "The share link settings have been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update share link settings.",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <Layout maxWidth="full">
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  const handlePermissionChange = (id: string, field: 'downloadable' | 'enableCommenting' | 'enableReview', checked: boolean) => {
    updateMutation.mutate({
      id,
      updates: { [field]: checked }
    });
  };

  const LinkSettingsContent = ({ link }: { link: ShareLinkWithAssetVersion }) => (
    <div className="grid gap-6 py-4">
      <div className="flex flex-col gap-2.5">
        <Label htmlFor={`password-${link.id}`} className="text-xs font-bold uppercase tracking-wider text-muted-foreground/60 px-1">Password Protection</Label>
        {hasFeature('passwordProtectedShares') ? (
          <Input
            id={`password-${link.id}`}
            type="password"
            autoComplete="new-password"
            className="h-11 rounded-xl bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 focus:ring-primary/20"
            placeholder={link.passwordHash ? "••••••••" : "No password"}
            onBlur={(e) => {
              if (e.target.value !== undefined) {
                updateMutation.mutate({ id: link.id, updates: { password: e.target.value } });
              }
            }}
          />
        ) : (
          <div className="p-3 bg-muted/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-muted-foreground font-medium flex items-center gap-2">
            <span className="px-1.5 py-0.5 bg-primary/10 text-primary rounded-md font-bold uppercase text-[9px]">Pro</span>
            Upgrade to add password protection
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between px-1">
          <Label htmlFor={`expires-${link.id}`} className="text-xs font-bold uppercase tracking-wider text-muted-foreground/60">Expiration Date</Label>
          {link.expiresAt && (
            <button
              onClick={() => updateMutation.mutate({ id: link.id, updates: { expiresAt: "" } })}
              className="text-[10px] font-black uppercase tracking-widest text-rose-500 hover:text-rose-400 transition-colors flex items-center gap-1"
            >
              <X className="h-2.5 w-2.5" /> Clear
            </button>
          )}
        </div>

        {hasFeature('shareLinkExpiry') ? (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "h-11 w-full justify-start text-left font-bold rounded-xl bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all",
                  !link.expiresAt && "text-muted-foreground font-medium"
                )}
              >
                <CalendarIcon className="mr-2.5 h-4 w-4 text-primary" />
                {link.expiresAt ? format(new Date(link.expiresAt), "PPP") : <span>Set expiration date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 bg-card backdrop-blur-xl border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl" align="start">
              <Calendar
                mode="single"
                selected={link.expiresAt ? new Date(link.expiresAt) : undefined}
                onSelect={(date) => {
                  if (date) {
                    // Set to end of day to be helpful
                    const endOfDay = new Date(date);
                    endOfDay.setHours(23, 59, 59, 999);
                    updateMutation.mutate({ id: link.id, updates: { expiresAt: endOfDay.toISOString() } });
                  }
                }}
                initialFocus
                disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                className="rounded-2xl p-4"
              />
            </PopoverContent>
          </Popover>
        ) : (
          <div className="p-3 bg-muted/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 text-xs text-muted-foreground font-medium flex items-center gap-2">
            <span className="px-1.5 py-0.5 bg-primary/10 text-primary rounded-md font-bold uppercase text-[9px]">Pro</span>
            Upgrade to set expiration dates
          </div>
        )}
      </div>

      <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800/50">
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
          <Label htmlFor={`dl-${link.id}`} className="font-bold cursor-pointer text-sm">Allow Downloads</Label>
          <Switch
            id={`dl-${link.id}`}
            checked={link.downloadable}
            onCheckedChange={(checked) => handlePermissionChange(link.id, 'downloadable', checked)}
          />
        </div>
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
          <Label htmlFor={`comm-${link.id}`} className="font-bold cursor-pointer text-sm">Allow Commenting</Label>
          <Switch
            id={`comm-${link.id}`}
            checked={link.enableCommenting}
            onCheckedChange={(checked) => handlePermissionChange(link.id, 'enableCommenting', checked)}
          />
        </div>
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
          <Label htmlFor={`rev-${link.id}`} className="font-bold cursor-pointer text-sm">Allow Reviews</Label>
          <Switch
            id={`rev-${link.id}`}
            checked={link.enableReview}
            onCheckedChange={(checked) => handlePermissionChange(link.id, 'enableReview', checked)}
          />
        </div>
      </div>
    </div>
  );

  return (
    <Layout maxWidth="full">
      <PageHeader
        title="Access Management"
        description="Manage active public share links."
      />

      <Card className="group bg-card rounded-[2.5rem] border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden relative flex flex-col border">
        {/* DESIGNER FILLER */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
          <div className="absolute -left-20 -top-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
          <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
            <svg width="100%" height="100%"><defs><pattern id="share-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#share-grid)" /></svg>
          </div>
          <div className="absolute right-8 top-8 flex flex-col sm:flex-row items-center gap-6 sm:gap-12 text-blue-500 opacity-[0.15] hidden sm:flex">
            <ExternalLink className="w-16 h-16 -rotate-12 group-hover:-translate-y-4 group-hover:-rotate-0 transition-all duration-1000" />
            <Eye className="w-24 h-24 rotate-12 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 delay-75" />
          </div>
        </div>

        <div className="relative z-10 p-2 sm:p-4">
          <CardHeader className="pb-8">
            <CardTitle className="text-2xl font-bold tracking-tight">Active Public Links</CardTitle>
            <CardDescription className="text-slate-500 font-medium">
              Review and revoke access to shared assets.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0 sm:p-6">
          {links && links.length > 0 ? (
            <>
              {/* Desktop Table View */}
              <div className="hidden md:block overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[200px] text-xs xl:text-sm font-bold uppercase tracking-wider">Asset</TableHead>
                  <TableHead className="text-xs xl:text-sm font-bold uppercase tracking-wider">Public Link</TableHead>
                  <TableHead className="hidden xl:table-cell text-xs xl:text-sm font-bold uppercase tracking-wider">Created At</TableHead>
                  <TableHead className="text-xs xl:text-sm font-bold uppercase tracking-wider">Expires</TableHead>
                  <TableHead className="hidden lg:table-cell text-xs xl:text-sm font-bold uppercase tracking-wider">Views</TableHead>
                  <TableHead className="hidden xl:table-cell text-xs xl:text-sm font-bold uppercase tracking-wider">Permissions</TableHead>
                  <TableHead className="text-right text-xs xl:text-sm font-bold uppercase tracking-wider">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {links.map((link) => (
                  <TableRow key={link.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-muted overflow-hidden flex-shrink-0 border border-border/50">
                           <img 
                              src={getAssetUrl(link.assetVersion.id, 'thumbnail')} 
                              alt="" 
                              className="w-full h-full object-cover"
                              crossOrigin="use-credentials"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMiIgaGVpZ2h0PSIzMiIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9ImN1cnJlbnRDb2xvciIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNCAyejh2OGgxVjV6Ii8+PHBhdGggZD0iTTE4IDlsNC00LTQtNHoiLz48cGF0aCBkPSJNMjIgNXY2Ii8+PHBhdGggZD0iTTIgMTFoMTB2MTBIMnoiLz48L3N2Zz4=';
                              }}
                           />
                        </div>
                        <div className="flex flex-col min-w-0">
                          <a href={`/assets/${link.assetVersion.asset.id}`} className="text-sm xl:text-base hover:text-primary transition-colors font-bold truncate block">
                            {link.assetVersion.asset.title}
                          </a>
                          <span className="text-[10px] xl:text-xs text-muted-foreground font-bold uppercase tracking-widest">
                            Version {link.assetVersion.version}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="items-center">
                        <a
                          href={`/share-public/${link.token}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline flex items-center"
                          title={`Share link: ${window.location.origin}/share/${link.token}`}
                        >
                          {`Link`}
                          <ExternalLink className="h-3 w-3 ml-1 text-muted-foreground" />

                        </a>
                      </div>
                    </TableCell>
                    <TableCell className="hidden xl:table-cell text-sm xl:text-base text-muted-foreground font-medium">{format(new Date(link.createdAt), "MMM d, yyyy")}</TableCell>
                    <TableCell>
                      {link.expiresAt ? (
                        <span className={cn("text-sm xl:text-base font-medium", new Date(link.expiresAt) < new Date() ? "text-destructive" : "")}>
                          {format(new Date(link.expiresAt), "MMM d, yyyy")}
                        </span>
                      ) : (
                        <span className="text-sm xl:text-base text-muted-foreground font-medium">Never</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      <div className="flex items-center font-bold text-sm xl:text-base">
                        <Eye className="h-4 w-4 xl:h-5 xl:w-5 mr-1.5 text-muted-foreground/60" />
                        {link.viewCount}
                      </div>
                    </TableCell>
                    <TableCell className="hidden xl:table-cell">
                      <div className="flex gap-2">
                        <span className={`text-[10px] 2xl:text-xs uppercase font-black px-2.5 py-1 rounded-md border ${link.downloadable ? 'bg-success/5 text-success border-success/20' : 'bg-muted/30 text-muted-foreground/40 border-border/50'}`}>
                          {link.downloadable ? 'DL' : 'No DL'}
                        </span>
                        <span className={`text-[10px] 2xl:text-xs uppercase font-black px-2.5 py-1 rounded-md border ${link.enableCommenting ? 'bg-primary/5 text-primary border-primary/20' : 'bg-muted/30 text-muted-foreground/40 border-border/50'}`}>
                          {link.enableCommenting ? 'COMM' : 'No COMM'}
                        </span>
                        <span className={`text-[10px] 2xl:text-xs uppercase font-black px-2.5 py-1 rounded-md border ${link.enableReview ? 'bg-purple-500/5 text-purple-500 border-purple-500/20' : 'bg-muted/30 text-muted-foreground/40 border-border/50'}`}>
                          {link.enableReview ? 'REV' : 'No REV'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="h-9 w-9 p-0 rounded-xl border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800">
                              <Settings className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="w-full sm:w-full sm:max-w-md p-0 overflow-hidden bg-card backdrop-blur-xl group !bottom-0 !top-[auto] !translate-y-0 !rounded-b-none !rounded-t-[2.5rem] sm:!bottom-[auto] sm:!top-[50%] sm:!-translate-y-1/2 sm:!rounded-[2.5rem] !mb-0 border-x-0 border-b-0 sm:border border-slate-200 dark:border-slate-800 max-h-[90dvh] sm:max-h-[85vh] !data-[state=open]:slide-in-from-bottom-full sm:!data-[state=open]:slide-in-from-top-[48%] shadow-2xl">
                            <div className="w-full flex justify-center pt-3 pb-1 sm:hidden absolute top-0 left-0 z-50">
                              <div className="w-12 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 opacity-40" />
                            </div>

                            <div className="p-6 sm:p-8">
                              <DialogHeader className="mb-6 pt-2 sm:pt-0">
                                <DialogTitle className="text-2xl font-bold tracking-tight">Link Settings</DialogTitle>
                              </DialogHeader>
                              <LinkSettingsContent link={link} />
                            </div>
                          </DialogContent>
                        </Dialog>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="max-w-[90vw] sm:max-w-md rounded-[2rem] border-slate-200 dark:border-slate-800 bg-card backdrop-blur-xl shadow-2xl">
                            <AlertDialogHeader>
                              <div className="w-12 h-12 bg-rose-500/10 rounded-full flex items-center justify-center mb-4">
                                <Trash2 className="h-6 w-6 text-rose-500" />
                              </div>
                              <AlertDialogTitle className="text-2xl font-bold tracking-tight">Revoke Access?</AlertDialogTitle>
                              <AlertDialogDescription className="text-[15px] font-medium leading-relaxed">
                                This will immediately disable the public link. Anyone attempting to access it will see an error.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter className="mt-8 gap-3">
                              <AlertDialogCancel className="h-11 rounded-xl font-bold border-slate-200 dark:border-slate-800">Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                variant="destructive"
                                className="h-11 rounded-xl font-bold bg-rose-600 hover:bg-rose-500 text-white border-0 shadow-lg shadow-rose-500/20"
                                onClick={() => deleteMutation.mutate(link.id)}
                              >
                                Revoke Access
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
              </div>

              {/* Mobile Card View */}
              <div className="grid grid-cols-1 gap-4 md:hidden p-4">
                {links.map((link) => (
                  <div key={`mobile-${link.id}`} className="bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-4 shadow-sm">
                    {/* Header Row */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 overflow-hidden">
                        <a href={`/assets/${link.assetVersion.asset.id}`} className="text-base font-bold text-slate-900 dark:text-slate-100 hover:text-primary transition-colors truncate block flex items-center gap-2">
                          {link.assetVersion.asset.title}
                          <span className="text-xs text-muted-foreground font-normal bg-muted px-1.5 py-0.5 rounded">
                            v{link.assetVersion.version}
                          </span>
                        </a>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground font-medium">
                          <span className="flex items-center gap-1">
                            <Eye className="h-3.5 w-3.5" />
                            {link.viewCount} Views
                          </span>
                          <span>•</span>
                          <span>{format(new Date(link.createdAt), "MMM d, yyyy")}</span>
                        </div>
                      </div>

                      <a
                        href={`/share-public/${link.token}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 flex items-center justify-center h-8 w-8 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    </div>

                    {/* Permissions Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                      <span className={cn("text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border", link.downloadable ? 'bg-success/10 text-success border-success/20' : 'bg-muted text-muted-foreground border-border')}>
                        {link.downloadable ? 'Download' : 'No DL'}
                      </span>
                      <span className={cn("text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border", link.enableCommenting ? 'bg-primary/10 text-primary border-primary/20' : 'bg-muted text-muted-foreground border-border')}>
                        {link.enableCommenting ? 'Comments' : 'No Comm.'}
                      </span>
                      <span className={cn("text-[9px] uppercase font-bold px-2 py-0.5 rounded-full border", link.enableReview ? 'bg-purple-500/10 text-purple-500 border-purple-500/20' : 'bg-muted text-muted-foreground border-border')}>
                        {link.enableReview ? 'Review' : 'No Rev.'}
                      </span>
                    </div>

                    {/* Footer Row */}
                    <div className="flex items-center justify-between pt-2">
                      <div className="text-xs font-semibold">
                        {link.expiresAt ? (
                          <span className={new Date(link.expiresAt) < new Date() ? "text-destructive" : "text-muted-foreground"}>
                            Exp: {format(new Date(link.expiresAt), "MMM d")}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">Never Expires</span>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="h-9 rounded-xl px-4 text-xs font-bold border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800">
                              <Settings className="h-3.5 w-3.5 mr-2" /> Configure
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="w-full sm:w-full sm:max-w-md p-0 overflow-hidden bg-card backdrop-blur-xl group !bottom-0 !top-[auto] !translate-y-0 !rounded-b-none !rounded-t-[2.5rem] sm:!bottom-[auto] sm:!top-[50%] sm:!-translate-y-1/2 sm:!rounded-[2.5rem] !mb-0 border-x-0 border-b-0 sm:border border-slate-200 dark:border-slate-800 max-h-[90dvh] sm:max-h-[85vh] !data-[state=open]:slide-in-from-bottom-full sm:!data-[state=open]:slide-in-from-top-[48%] shadow-2xl">
                            <div className="w-full flex justify-center pt-3 pb-1 sm:hidden absolute top-0 left-0 z-50">
                              <div className="w-12 h-1.5 rounded-full bg-slate-300 dark:bg-slate-700 opacity-40" />
                            </div>

                            <div className="p-6 sm:p-8">
                              <DialogHeader className="mb-6 pt-2 sm:pt-0 text-left">
                                <DialogTitle className="text-2xl font-bold tracking-tight">Link Settings</DialogTitle>
                              </DialogHeader>
                              <LinkSettingsContent link={link} />
                            </div>
                          </DialogContent>
                        </Dialog>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg text-destructive hover:bg-destructive/10">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="max-w-[90vw] sm:max-w-md rounded-[2rem] border-slate-200 dark:border-slate-800 bg-card backdrop-blur-xl shadow-2xl">
                            <AlertDialogHeader>
                              <div className="w-12 h-12 bg-rose-500/10 rounded-full flex items-center justify-center mb-4">
                                <Trash2 className="h-6 w-6 text-rose-500" />
                              </div>
                              <AlertDialogTitle className="text-2xl font-bold tracking-tight">Revoke Access?</AlertDialogTitle>
                              <AlertDialogDescription className="text-[15px] font-medium leading-relaxed">
                                This will immediately disable the public link. Anyone attempting to access it will see an error.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter className="mt-8 gap-3">
                              <AlertDialogCancel className="h-11 rounded-xl font-bold border-slate-200 dark:border-slate-800">Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                className="h-11 rounded-xl font-bold bg-rose-600 hover:bg-rose-500 text-white border-0 shadow-lg shadow-rose-500/20"
                                variant="destructive"
                                onClick={() => deleteMutation.mutate(link.id)}
                              >
                                Revoke Access
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
              <div className="text-center py-12 text-muted-foreground p-6">
              No active share links found.
            </div>
          )}
        </CardContent>
        </div>
      </Card>
    </Layout>
  );
}
