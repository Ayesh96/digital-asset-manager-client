import { 
  API_SUBSCRIPTION_CURRENT, 
  API_SUBSCRIPTION_USAGE, 
  API_SUBSCRIPTION_PLANS,
  API_SUBSCRIPTION_VALIDATE_COUPON,
  API_SUBSCRIPTION_APPLY_COUPON
} from "@/globals/constants/endpoints";
import { useAuth } from "@/hooks/use-auth";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { Subscription, SubscriptionPlan, UsageMetrics, PlanFeatures } from "@shared/schema";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createContext, ReactNode, useContext } from "react";
import { useToast } from "./use-toast";

type SubscriptionContextType = {
  subscription: (Subscription & { plan: SubscriptionPlan }) | null;
  usage: UsageMetrics | null;
  plans: SubscriptionPlan[] | null;
  isLoading: boolean;
  error: Error | null;
  validateCouponMutation: any;
  applyCouponMutation: any;
  isOverLimit: (metric: keyof UsageMetrics) => boolean;
  getRemaining: (metric: keyof UsageMetrics) => number | "unlimited";
  getUsagePercentage: (metric: keyof UsageMetrics) => number;
  hasFeature: (feature: keyof import("@shared/schema").PlanFeatures) => boolean;
};

const SubscriptionContext = createContext<SubscriptionContextType | null>(null);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { toast } = useToast();

  const {
    data: subscription,
    isLoading: isSubLoading,
    error: subError,
  } = useQuery<(Subscription & { plan: SubscriptionPlan }), Error>({
    queryKey: [API_SUBSCRIPTION_CURRENT],
    queryFn: () => api.getCurrentSubscription(),
    enabled: !!user,
  });

  const {
    data: usage,
    isLoading: isUsageLoading,
  } = useQuery<UsageMetrics, Error>({
    queryKey: [API_SUBSCRIPTION_USAGE],
    queryFn: () => api.getUsage(),
    enabled: !!user,
  });

  const {
    data: plans,
    isLoading: isPlansLoading,
  } = useQuery<SubscriptionPlan[], Error>({
    queryKey: [API_SUBSCRIPTION_PLANS],
    queryFn: () => api.getPlans(),
  });

  const validateCouponMutation = useMutation({
    mutationFn: (data: { code: string; planId?: string }) => 
      api.validateCoupon(data.code, data.planId),
  });

  const applyCouponMutation = useMutation({
    mutationFn: (data: { code: string; subscriptionId: string }) => 
      api.applyCoupon(data.code, data.subscriptionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [API_SUBSCRIPTION_CURRENT] });
      toast({
        title: "Coupon applied",
        description: "Your discount has been applied to your subscription.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to apply coupon",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getLimitValue = (metric: keyof UsageMetrics): number => {
    if (!subscription?.plan) return 0;
    const plan = subscription.plan;
    switch (metric) {
      case 'assetsCount': return plan.maxAssets;
      case 'storageUsedBytes': return plan.maxStorageBytes;
      case 'teamMembersCount': return plan.maxTeamMembers;
      case 'shareLinksCount': return plan.maxShareLinks;
      case 'foldersCount': return plan.maxFolders;
      default: return 0;
    }
  };

  const isOverLimit = (metric: keyof UsageMetrics): boolean => {
    if (!usage || !subscription?.plan) return false;
    const limit = getLimitValue(metric);
    if (limit === -1) return false;
    return (usage[metric] as number) >= limit;
  };

  const getRemaining = (metric: keyof UsageMetrics): number | "unlimited" => {
    if (!usage || !subscription?.plan) return 0;
    const limit = getLimitValue(metric);
    if (limit === -1) return "unlimited";
    return Math.max(0, limit - (usage[metric] as number));
  };

  const getUsagePercentage = (metric: keyof UsageMetrics): number => {
    if (!usage || !subscription?.plan) return 0;
    const limit = getLimitValue(metric);
    if (limit === -1) return 0;
    if (limit === 0) return 100;
    return Math.min(100, Math.round(((usage[metric] as number) / limit) * 100));
  };

  const hasFeature = (feature: keyof PlanFeatures): boolean => {
    if (!subscription?.plan?.features) return false;
    return !!subscription.plan.features[feature];
  };

  return (
    <SubscriptionContext.Provider
      value={{
        subscription: subscription ?? null,
        usage: usage ?? null,
        plans: plans ?? null,
        isLoading: isSubLoading || isUsageLoading || isPlansLoading,
        error: subError,
        validateCouponMutation,
        applyCouponMutation,
        isOverLimit,
        getRemaining,
        getUsagePercentage,
        hasFeature,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error("useSubscription must be used within a SubscriptionProvider");
  }
  return context;
}
