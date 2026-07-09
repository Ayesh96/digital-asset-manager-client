import { useSubscription } from "@/hooks/use-subscription";
import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout/layout";
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Check,
  Flame,
  HardDrive,
  Share2,
  Users,
  Link as LinkIcon,
  Zap,
  AlertTriangle,
  CreditCard,
  History,
  TrendingUp,
  Clock,
  ArrowUpRight
} from "lucide-react";
import { format } from "date-fns";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAnalytics } from "@/hooks/use-analytics";
import { useEffect, useState } from "react";

const planFeaturesMap: Record<string, string[]> = {
  free: [
    "5 Team Members",
    "5 GB Storage",
    "10 Assets Limit",
    "5 Share Links Limit",
    "Basic Asset Sharing",
    "Standard Commenting",
    "Version History & Workflows",
    "Guest Commenting / Approvals",
    "Custom Branding (Team Logos & Colors)",
  ],
  pro: [
    "15 Team Members",
    "50 GB Storage",
    "Unlimited Assets Limit",
    "50 Share Links Limit",
    "Password-Protected Shares & Link Expirations",
    "Video Timestamped & Annotated Comments",
    "Guest Commenting / Approvals",
    "Custom Branding (Team Logos & Colors)",
  ],
  enterprise: [
    "Unlimited Team Members",
    "1 TB Storage",
    "Unlimited Assets Limit",
    "Unlimited Share Links Limit",
    "Advanced Permissions & Roles",
    "Advanced Metadata & Analytics",
    "Data Export & Audit Logs",
    "Priority Support",
    "Guest Commenting / Approvals",
    "Custom Branding (Team Logos & Colors)",
  ],
  founder: [
    "25 Team Members",
    "250 GB Storage",
    "Unlimited Assets Limit",
    "Unlimited Share Links Limit",
    "Advanced Permissions & Roles",
    "Advanced Metadata & Analytics",
    "Data Export & Audit Logs",
    "Priority Support",
    "Guest Commenting / Approvals",
    "Custom Branding (Team Logos & Colors)",
  ]
};

const planNameOverrides: Record<string, string> = {
  free: "Free",
  pro: "Agency",
  enterprise: "Studio",
  founder: "Founder"
};

export default function BillingPage() {
  const { subscription, usage, getUsagePercentage, getRemaining, applyCouponMutation } = useSubscription();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { trackSubscriptionView } = useAnalytics();
  const [couponCode, setCouponCode] = useState('');

  const currentPlan = subscription?.plan;
  const isOwner = user?.role === 'owner';

  useEffect(() => {
    if (currentPlan) {
      trackSubscriptionView(currentPlan.name);
    }
  }, [currentPlan, trackSubscriptionView]);

  if (!subscription || !usage || !currentPlan) return (
    <Layout maxWidth="full">
      <div className="px-4 sm:px-6 lg:px-8 py-20 flex flex-col items-center justify-center min-h-[400px] text-center">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
          <AlertTriangle className="h-8 w-8 text-muted-foreground/40" />
        </div>
        <h2 className="text-xl font-semibold text-foreground">Billing Data Unavailable</h2>
        <p className="text-muted-foreground mt-2 max-w-sm">We couldn't retrieve your subscription details. Please refresh the page or contact support.</p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => window.location.reload()}
        >
          Refresh Page
        </Button>
      </div>
    </Layout>
  );

  const handleApplyCoupon = () => {
    if (couponCode && subscription) {
      applyCouponMutation.mutate({ code: couponCode, subscriptionId: subscription.id });
      setCouponCode('');
    }
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    if (bytes === -1) return 'Unlimited';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const storagePercentage = getUsagePercentage('storageUsedBytes');
  const assetsPercentage = getUsagePercentage('assetsCount');
  const membersPercentage = getUsagePercentage('teamMembersCount');
  const linksPercentage = getUsagePercentage('shareLinksCount');

  const getUsageLevel = (percentage: number) => {
    if (percentage >= 90) return 'critical';
    if (percentage >= 75) return 'warning';
    return 'normal';
  };

  const storageLevel = getUsageLevel(storagePercentage);
  const assetsLevel = getUsageLevel(assetsPercentage);
  const membersLevel = getUsageLevel(membersPercentage);
  const linksLevel = getUsageLevel(linksPercentage);

  const needsUpgrade = [storageLevel, assetsLevel, membersLevel, linksLevel].some(level => level === 'critical');

  return (
    <Layout maxWidth="full">
      <main className="flex-grow pt-8 pb-20 px-4 sm:px-8 lg:px-12 relative overflow-hidden">
        {/* DESIGNER FILLER BACKGROUND */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full -z-10">
          <div className="absolute -left-[10%] top-[5%] w-[40%] h-[40%] bg-indigo-500/5 rounded-full blur-[120px] opacity-50" />
          <div className="absolute -right-[10%] top-[20%] w-[50%] h-[50%] bg-blue-500/5 rounded-full blur-[150px] opacity-40" />
          <div className="absolute top-0 left-0 h-full w-full opacity-[0.02] dark:opacity-[0.04] [mask-image:radial-gradient(ellipse_at_center,white,transparent)]">
            <svg width="100%" height="100%"><defs><pattern id="billing-grid" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#billing-grid)" /></svg>
          </div>
        </div>

        <PageHeader
          title="Billing & Subscription"
          description="Manage your team's plan, usage, and billing details."
          actions={
            isOwner && (
              <Button onClick={() => setLocation("/pricing")} className="h-11 px-6 rounded-xl bg-primary shadow-lg shadow-primary/20 font-bold hover:scale-[1.02] active:scale-[0.98] transition-all">
                <Zap className="mr-2 h-4 w-4" />
                {needsUpgrade ? 'Upgrade Plan' : 'Change Plan'}
              </Button>
            )
          }
        />

        <div className="space-y-10 relative z-10">
        {/* Row 1: Plan & Promotions - Equal Height Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch">
          <div className="lg:col-span-2">
              <Card className="group bg-card dark:bg-card backdrop-blur-xl rounded-[2.5rem] border-slate-200 dark:border-slate-800 shadow-xl relative overflow-hidden flex flex-col h-full transition-all hover:shadow-2xl">
              {/* DESIGNER FILLER */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
                <div className="absolute -left-20 -top-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
                <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
                  <svg width="100%" height="100%"><defs><pattern id="plan-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#plan-grid)" /></svg>
                </div>
                <div className="absolute right-8 top-12 flex flex-col sm:flex-row items-center gap-6 sm:gap-12 text-blue-500 opacity-[0.10] hidden sm:flex">
                  <Flame className="w-16 h-16 -rotate-12 group-hover:-translate-y-4 group-hover:-rotate-0 transition-all duration-1000" />
                  <Zap className="w-24 h-24 rotate-12 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 delay-75" />
                </div>
              </div>

              <div className="relative z-10 flex flex-col h-full p-2 sm:p-4">
              <CardHeader className="pb-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                          <CardTitle className="text-2xl font-bold tracking-tight capitalize text-foreground">
                            {planNameOverrides[currentPlan.id] || currentPlan.name} Plan
                      </CardTitle>
                          <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 rounded-full px-4 font-bold text-xs uppercase ">
                        Active
                      </Badge>
                    </div>
                    <CardDescription className="text-sm xl:text-base font-medium">
                      Billed monthly. Next renewal on {format(new Date(subscription.currentPeriodEnd), 'PP')}
                    </CardDescription>
                  </div>
                  <div className="md:text-right">
                        <p className="text-4xl font-bold text-foreground tracking-tighter">
                      ${currentPlan.monthlyPrice / 100}
                          <span className="text-sm font-bold text-muted-foreground/40 ml-1">/mo</span>
                    </p>
                        <p className="text-xs text-muted-foreground font-bold uppercase  mt-2">{subscription.status}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0 border-t pt-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                      <TrendingUp className="h-4 w-4 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-xs xl:text-sm text-muted-foreground font-medium leading-none mb-1">Billing Cycle</p>
                      <p className="text-sm xl:text-base font-semibold text-foreground">Monthly</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 bg-orange-500/10 rounded-lg flex items-center justify-center">
                      <Clock className="h-4 w-4 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-xs xl:text-sm text-muted-foreground font-medium leading-none mb-1">Renewal Date</p>
                      <p className="text-sm xl:text-base font-semibold text-foreground">{format(new Date(subscription.currentPeriodEnd), 'MMM dd, yyyy')}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-1">
              <Card className="group bg-card dark:bg-card backdrop-blur-xl rounded-[2.5rem] border-slate-200 dark:border-slate-800 shadow-xl relative overflow-hidden flex flex-col border h-full transition-all">
              {/* DESIGNER FILLER */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
                <div className="absolute -right-20 -top-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
                <div className="absolute top-0 left-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
                  <svg width="100%" height="100%"><defs><pattern id="promo-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#promo-grid)" /></svg>
                </div>
              </div>

              <div className="relative z-10 flex flex-col h-full p-2 sm:p-4">
              <CardHeader className="pb-4">
                <CardTitle className="text-lg">Promotions</CardTitle>
                <CardDescription>Enter a code to apply a discount.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 border-t pt-6 flex-1 flex flex-col justify-center">
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <input
                      id="coupon-code"
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Coupon code"
                          className="flex-1 min-w-0 px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                    <Button
                      onClick={handleApplyCoupon}
                      disabled={applyCouponMutation.isPending || !couponCode.trim()}
                          className="h-11 px-6 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 disabled:opacity-100 disabled:bg-slate-200 disabled:text-slate-400 disabled:dark:bg-slate-800 disabled:dark:text-slate-500 disabled:cursor-not-allowed transition-all"
                    >
                      {applyCouponMutation.isPending ? "..." : "Apply"}
                    </Button>
                  </div>
                </div>
              </CardContent>
              </div>
            </Card>
          </div>
        </div>

        {/* Row 2: Usage, Features & Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Resource Usage - Unified Card */}
              <Card className="group bg-card dark:bg-card backdrop-blur-xl rounded-[3rem] border-slate-200 dark:border-slate-800 shadow-xl relative flex flex-col border transition-all hover:shadow-2xl">
              <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
                <div className="absolute -left-20 -top-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
                <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_top,white,transparent)]">
                  <svg width="100%" height="100%"><defs><pattern id="usage-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#usage-grid)" /></svg>
                </div>
                <div className="absolute right-8 top-12 flex items-center gap-12 text-blue-500 opacity-[0.10] hidden sm:flex">
                  <TrendingUp className="w-32 h-32 rotate-12 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 delay-75" />
                </div>
              </div>

              <div className="relative z-10 p-2 sm:p-4 flex flex-col">
                  <CardHeader className="pb-8">
                    <CardTitle className="text-2xl font-bold tracking-tight flex items-center gap-3">
                      <div className="h-10 w-10 rounded-2xl bg-orange-500/10 flex items-center justify-center">
                        <Flame className="h-5 w-5 text-orange-500" />
                      </div>
                  Resource Usage
                </CardTitle>
                    <CardDescription className="text-sm font-medium opacity-60">
                  Real-time monitoring of your plan limits and consumption.
                </CardDescription>
              </CardHeader>
              <CardContent className="border-t pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
                  <UsageMetricItem
                    title="Storage"
                    used={formatBytes(usage.storageUsedBytes)}
                    total={currentPlan.maxStorageBytes === -1 ? 'Unlimited' : formatBytes(currentPlan.maxStorageBytes)}
                    percentage={storagePercentage}
                    level={storageLevel}
                    icon={<HardDrive className="h-4 w-4" />}
                    colorClass="text-blue-500"
                    bgClass="bg-blue-500/10"
                  />
                  <UsageMetricItem
                    title="Assets"
                    used={usage.assetsCount}
                    total={currentPlan.maxAssets === -1 ? 'Unlimited' : currentPlan.maxAssets}
                    percentage={assetsPercentage}
                    level={assetsLevel}
                    icon={<LinkIcon className="h-4 w-4" />}
                    colorClass="text-purple-500"
                    bgClass="bg-purple-500/10"
                  />
                  <UsageMetricItem
                    title="Team Members"
                    used={usage.teamMembersCount}
                    total={currentPlan.maxTeamMembers === -1 ? 'Unlimited' : currentPlan.maxTeamMembers}
                    percentage={membersPercentage}
                    level={membersLevel}
                    icon={<Users className="h-4 w-4" />}
                    colorClass="text-green-500"
                    bgClass="bg-green-500/10"
                  />
                  <UsageMetricItem
                    title="Share Links"
                    used={usage.shareLinksCount}
                    total={currentPlan.maxShareLinks === -1 ? 'Unlimited' : currentPlan.maxShareLinks}
                    percentage={linksPercentage}
                    level={linksLevel}
                    icon={<Share2 className="h-4 w-4" />}
                    colorClass="text-cyan-500"
                    bgClass="bg-cyan-500/10"
                  />
                </div>
              </CardContent>
              </div>
            </Card>

            {/* Features Inventory - Unified Card */}
              <Card className="group bg-card dark:bg-card backdrop-blur-md rounded-[3rem] border-slate-200 dark:border-slate-800 shadow-sm relative flex flex-col border transition-all">
              <div className="relative z-10 flex flex-col p-2 sm:p-4">
              <CardHeader>
                    <CardTitle className="text-xl font-bold tracking-tight">Included in {planNameOverrides[currentPlan.id] || currentPlan.name}</CardTitle>
                    <CardDescription className="text-sm font-medium opacity-60">Advanced capabilities enabled for your account.</CardDescription>
              </CardHeader>
                  <CardContent className="border-t border-slate-200 dark:border-slate-800/50 pt-8">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                      {planFeaturesMap[currentPlan.id]?.map((feature, idx) => (
                        <div key={idx} className="flex items-start gap-3 group/item">
                          <div className="h-5 w-5 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5 transition-transform group-hover/item:scale-110">
                            <Check className="h-3 w-3 text-emerald-500 stroke-[4px]" />
                      </div>
                          <span className="text-sm font-bold text-muted-foreground/80 group-hover:text-foreground transition-colors leading-tight">{feature}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-1 space-y-6">
            {/* Account Actions */}
            {isOwner && (
                <Card className="group bg-card dark:bg-card backdrop-blur-xl rounded-[2.5rem] border-slate-200 dark:border-slate-800 shadow-xl relative flex flex-col border overflow-hidden">
                <div className="relative z-10 flex flex-col p-2 sm:p-4">
                <CardHeader className="pb-4">
                      <CardTitle className="text-lg font-bold tracking-tight">Management</CardTitle>
                </CardHeader>
                    <CardContent className="space-y-3 border-t border-slate-200 dark:border-slate-800/50 pt-6 pb-4">
                  <Button
                    variant="outline"
                        className="w-full h-12 justify-start rounded-xl border-slate-200 dark:border-slate-800 font-bold text-xs xl:text-sm uppercase text-muted-foreground hover:text-primary transition-all"
                    onClick={() => setLocation("/pricing")}
                  >
                        <ArrowUpRight className="mr-2.5 h-4 w-4" />
                        View All Plans
                  </Button>
                  <Button
                    variant="outline"
                        className="w-full h-11 justify-start rounded-xl border-slate-200 dark:border-slate-800 font-bold text-xs uppercase  text-muted-foreground"
                  >
                        <History className="mr-2.5 h-4 w-4" />
                    Billing History
                  </Button>
                      <div className="pt-4 mt-2 border-t border-slate-200 dark:border-slate-800/50">
                    <Button
                      variant="ghost"
                          className="w-full h-11 justify-start rounded-xl font-bold text-xs uppercase  text-rose-500 hover:text-rose-600 hover:bg-rose-500/10"
                    >
                          <CreditCard className="mr-2.5 h-4 w-4" />
                      Cancel Subscription
                    </Button>
                  </div>
                </CardContent>
                </div>
              </Card>
            )}

            {/* Support Box */}
            <div className="p-6 bg-muted/30 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm">
              <h4 className="text-sm xl:text-base font-semibold text-foreground mb-1">Need help?</h4>
              <p className="text-xs xl:text-sm text-muted-foreground mb-3 leading-relaxed">
                Contact our support team for custom enterprise solutions or billing inquiries.
              </p>
              <Button variant="link" className="p-0 h-auto text-primary text-xs xl:text-sm font-semibold">
                Contact Support →
              </Button>
            </div>
          </div>
        </div>
      </div>
      </main>
    </Layout>
  );
}

function UsageMetricItem({
  title,
  used,
  total,
  percentage,
  level,
  icon,
  colorClass,
  bgClass
}: {
  title: string;
  used: string | number;
  total: string | number;
  percentage: number;
  level: 'normal' | 'warning' | 'critical';
  icon: React.ReactNode;
  colorClass: string;
  bgClass: string;
}) {
  return (
    <div className="group">
      <div className="flex items-center mb-5">
        <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110", bgClass, colorClass)}>
          {icon}
        </div>
        <div className="ml-4 flex-1">
          <h4 className="text-xs xl:text-sm font-bold uppercase text-muted-foreground/60">{title}</h4>
        </div>
        <div className="text-right">
          <span className={cn(
            "text-sm font-bold tracking-tight",
            level === 'critical' ? 'text-destructive' : level === 'warning' ? 'text-orange-500' : 'text-foreground'
          )}>
            {percentage}%
          </span>
        </div>
      </div>

      <div className="mb-5">
        <p className="text-3xl font-bold text-foreground tracking-tighter leading-none">
          {used}
          <span className="text-sm tracking-wider font-bold text-muted-foreground/30 uppercase ml-2">/ {total}</span>
        </p>
      </div>

      <Progress
        value={percentage}
        className="h-2 mb-3 bg-slate-100 dark:bg-slate-800/50"
        indicatorClassName={cn(
          "transition-all duration-1000",
          level === 'critical' ? 'bg-destructive' : level === 'warning' ? 'bg-orange-500' : 'bg-primary'
        )}
      />

      {level !== 'normal' && (
        <p className={cn(
          "text-xs xl:text-sm font-bold uppercase tracking-[0.2em] flex items-center gap-1.5",
          level === 'critical' ? 'text-destructive' : 'text-orange-500'
        )}>
          <AlertTriangle className="h-3 w-3 xl:h-4 xl:w-4" />
          {level === 'critical' ? 'Critically High' : 'Near Limit'}
        </p>
      )}
    </div>
  );
}
