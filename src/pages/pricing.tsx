import { useSubscription } from "@/hooks/use-subscription";
import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, ArrowRight, Star, Sparkles, Building2, Rocket, X, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocation } from "wouter";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { SubscriptionPlan } from "@shared/schema";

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
  ]
};

const planNameOverrides: Record<string, string> = {
  free: "Free",
  pro: "Agency",
  enterprise: "Studio"
};

export default function PricingPage() {
  const { plans, subscription, usage } = useSubscription();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  if (!plans) return null;

  const getPlanIcon = (id: string) => {
    switch (id) {
      case 'free': return <Rocket className="h-6 w-6 text-muted-foreground" />;
      case 'pro': return <Sparkles className="h-6 w-6 text-primary animate-pulse" />;
      case 'enterprise': return <Building2 className="h-6 w-6 text-accent-foreground" />;
      default: return <Star className="h-6 w-6" />;
    }
  };

  const getPlanHighlight = (id: string) => {
    switch (id) {
      case 'pro': return "Most Popular";
      case 'enterprise': return "Best for Teams";
      default: return null;
    }
  };

  const handleSelectPlan = (planId: string) => {
    if (!user) {
      setLocation("/auth");
      return;
    }

    const targetPlan = plans.find(p => p.id === planId);
    if (!targetPlan) return;

    // Check downgrade constraints
    if (usage && targetPlan.maxTeamMembers !== -1 && usage.teamMembersCount > targetPlan.maxTeamMembers) {
      setErrorMessage(`You currently have ${usage.teamMembersCount} team members. Please remove ${usage.teamMembersCount - targetPlan.maxTeamMembers} members before downgrading to the ${targetPlan.name} Plan.`);
      setShowErrorModal(true);
      return;
    }

    // Pass constraints, proceed to confirm logic
    setSelectedPlan(targetPlan);
    setShowConfirmModal(true);
  };

  const confirmPlanChange = () => {
    setShowConfirmModal(false);

    // In a real implementation we would hit actual billing endpoints
    toast({
      title: "Plan change requested",
      description: `We are redirecting you to checkout for the ${selectedPlan?.name} plan.`,
    });

    // Fallback Mock processing for demo
    setTimeout(() => {
      window.location.href = "mailto:billing@example.com?subject=Plan%20Upgrade%20Request";
    }, 1500);
  };

  return (
    <Layout maxWidth="full">
      <main className="flex-grow pt-24 pb-20 md:pt-40 md:pb-48 px-4 sm:px-8 lg:px-12 relative min-h-[calc(100vh-64px)]">
        {/* DESIGNER FILLER: The Pricing Cosmos */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
          <div className="absolute -left-[10%] top-[5%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px] opacity-50" />
          <div className="absolute -right-[10%] top-[20%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[150px] opacity-40" />
          <div className="absolute left-[30%] bottom-[10%] w-[40%] h-[40%] bg-sky-400/10 rounded-full blur-[100px] opacity-30" />

          <div className="absolute top-0 left-0 h-full w-full opacity-[0.03] dark:opacity-[0.05] [mask-image:radial-gradient(ellipse_at_center,white,transparent)]">
            <svg width="100%" height="100%"><defs><pattern id="pricing-grid" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#pricing-grid)" /></svg>
          </div>
        </div>

        <div className="relative z-10 text-center space-y-6 mb-24 max-w-4xl mx-auto">
          <Badge variant="outline" className="px-5 py-1.5 text-[10px] font-black uppercase tracking-[0.2em] border-primary/20 bg-primary/5 text-primary rounded-full">
            Pricing & Plans
          </Badge>
          <h1 className="text-5xl font-black tracking-tight sm:text-7xl lg:text-8xl bg-clip-text text-transparent bg-gradient-to-b from-foreground to-foreground/70">
            Scale Your <span className="text-primary">Vision</span>
          </h1>
          <p className="text-xl text-muted-foreground/80 max-w-2xl mx-auto font-medium leading-relaxed">
            From solo creators to global studios. Manage, collaborate, and deliver assets with precision.
          </p>
        </div>

        <div className="relative z-10 grid lg:grid-cols-3 gap-10 lg:gap-8 xl:gap-12 max-w-[1400px] mx-auto py-12">
          {plans.filter(p => p.id !== 'pro_trial' && p.id !== 'founder').map((plan) => {
            const isCurrent = subscription?.planId === plan.id;
            const highlight = getPlanHighlight(plan.id);

            return (
              <Card
                key={plan.id}
                className={cn(
                  "relative flex flex-col h-full border-2 transition-all duration-700 hover:shadow-2xl hover:-translate-y-3 rounded-[3rem]",
                  plan.id === 'pro' ? "border-primary shadow-2xl shadow-primary/20 scale-105 z-10 bg-background/60 dark:bg-slate-900/60 backdrop-blur-2xl" : "border-slate-200 dark:border-slate-800/80 scale-100 bg-background/40 dark:bg-slate-900/40 backdrop-blur-xl",
                  isCurrent && "border-primary/50 bg-primary/5 ring-4 ring-primary/5"
                )}
              >
                {highlight && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 pb-1">
                    <Badge className="bg-primary text-primary-foreground px-6 py-2 shadow-xl shadow-primary/40 border-none font-black text-[10px] uppercase tracking-widest rounded-full">
                      {highlight}
                    </Badge>
                  </div>
                )}

                <CardHeader className="text-center pt-12 pb-8">
                  <div className="mx-auto bg-primary/10 p-5 rounded-[2rem] w-fit mb-6 border border-primary/20">
                    {getPlanIcon(plan.id)}
                  </div>
                  <CardTitle className="text-4xl font-black tracking-tight text-foreground">{planNameOverrides[plan.id] || plan.name}</CardTitle>
                  <p className="text-muted-foreground/60 text-xs font-bold uppercase tracking-widest mt-3 px-6 h-8 flex items-center justify-center">{plan.description}</p>
                </CardHeader>

                <CardContent className="flex-grow space-y-10 px-8 sm:px-10">
                  <div className="text-center">
                    <div className="flex items-baseline justify-center gap-1.5">
                      <span className="text-6xl font-black text-foreground tracking-tighter">${plan.monthlyPrice / 100}</span>
                      <span className="text-muted-foreground/40 font-black text-[11px] uppercase tracking-[0.2em]">/mo</span>
                    </div>
                  </div>

                  <div className="space-y-6 pt-10 border-t border-slate-200/50 dark:border-slate-800/50">
                    <p className="text-[10px] text-muted-foreground/40 font-black uppercase tracking-[0.2em]">What's Included</p>
                    <ul className="space-y-6">
                      {planFeaturesMap[plan.id]?.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-4 group/item">
                          <div className="h-6 w-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5 transition-transform group-hover/item:scale-110">
                            <Check className="h-3.5 w-3.5 text-emerald-500 stroke-[4px]" />
                          </div>
                          <span className="text-sm font-bold text-muted-foreground group-hover:text-foreground transition-colors leading-tight">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>

                <CardFooter className="pb-12 px-8 sm:px-10 mt-auto">
                  <div className="w-full">
                    <Button
                      className={cn(
                        "w-full h-14 rounded-2xl text-[13px] font-black uppercase tracking-widest transition-all duration-300 shadow-xl",
                        plan.id === 'pro'
                          ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/20 hover:scale-[1.02] active:scale-[0.98]"
                          : "bg-slate-100 dark:bg-slate-800/50 hover:bg-slate-200 dark:hover:bg-slate-700 text-foreground border-slate-200/50 dark:border-slate-700",
                        isCurrent && "opacity-80 cursor-not-allowed bg-emerald-600 hover:bg-emerald-600 text-white shadow-emerald-500/20"
                      )}
                      onClick={() => !isCurrent && handleSelectPlan(plan.id)}
                      disabled={isCurrent}
                    >
                      {isCurrent ? "Current Plan" : "Get Started"}
                      {!isCurrent && <ArrowRight className="ml-2.5 h-4 w-4 stroke-[3px]" />}
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </main>

      {/* Downgrade Block Modal */}
      <Dialog open={showErrorModal} onOpenChange={setShowErrorModal}>
        <DialogContent className="sm:max-w-md bg-card">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Action Blocked
            </DialogTitle>
            <DialogDescription className="text-base text-foreground mt-2">
              {errorMessage}
            </DialogDescription>
          </DialogHeader>
          <div className="bg-muted p-4 rounded-md text-sm text-muted-foreground mt-4">
            <p><strong>Note:</strong> Downgrades that exceed storage or active link limits won't be completely blocked, but functionality will be disabled until you comply with the new limits. However, member count must be reduced before proceeding.</p>
          </div>
          <DialogFooter className="mt-6">
            <Button onClick={() => setShowErrorModal(false)}>Understand</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirm Plan Modal */}
      <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
        <DialogContent className="sm:max-w-md bg-card">
          <DialogHeader>
            <DialogTitle>Confirm Plan Change</DialogTitle>
            <DialogDescription className="mt-2 text-foreground">
              Are you sure you want to change your plan to <strong>{selectedPlan?.name}</strong>?
            </DialogDescription>
          </DialogHeader>
          {usage && selectedPlan && (() => {
            const warnings: string[] = [];
            if (selectedPlan.maxStorageBytes !== -1 && usage.storageUsedBytes > selectedPlan.maxStorageBytes) {
              warnings.push(`Your storage (${(usage.storageUsedBytes / 1024 / 1024 / 1024).toFixed(2)}GB) will exceed the new limit of ${selectedPlan.maxStorageBytes / 1024 / 1024 / 1024}GB. Uploads will be disabled.`);
            }
            if (selectedPlan.maxAssets !== -1 && usage.assetsCount > selectedPlan.maxAssets) {
              warnings.push(`You have ${usage.assetsCount} assets. The new limit is ${selectedPlan.maxAssets}. Uploads will be disabled.`);
            }
            if (selectedPlan.maxShareLinks !== -1 && usage.shareLinksCount > selectedPlan.maxShareLinks) {
              warnings.push(`You have ${usage.shareLinksCount} share links. The new limit is ${selectedPlan.maxShareLinks}. You won't be able to create new ones.`);
            }

            if (warnings.length > 0) {
              return (
                <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-md text-sm mt-4">
                  <h4 className="font-semibold text-orange-600 mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" /> Usage Warnings
                  </h4>
                  <ul className="list-disc pl-5 space-y-1 text-orange-700">
                    {warnings.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              );
            }
            return null;
          })()}
          <DialogFooter className="mt-6 sm:justify-between">
            <Button variant="ghost" onClick={() => setShowConfirmModal(false)}>Cancel</Button>
            <Button onClick={confirmPlanChange}>Proceed to Checkout</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
