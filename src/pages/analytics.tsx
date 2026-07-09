import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/common/page-header";
import { AnalyticsStatsCards } from "@/components/analytics/analytics-stats-cards";
import { UploadTrendsChart } from "@/components/analytics/upload-trends-chart";
import { StatusDistributionChart } from "@/components/analytics/status-distribution-chart";
import { TeamPerformanceTable } from "@/components/analytics/team-performance-table";
import { api } from "@/lib/api";
import {
  API_ANALYTICS_STATS,
  API_ANALYTICS_TRENDS,
  API_ANALYTICS_REVIEW_PERFORMANCE,
  API_ANALYTICS_TYPE_DISTRIBUTION,
  API_ANALYTICS_TEAM_PERFORMANCE,
  API_ANALYTICS_VERSIONING,
  API_ANALYTICS_COMMENTS,
  API_ANALYTICS_WORKFLOW,
} from "@/globals/constants/endpoints";
import { AssetTypeDistributionChart } from "@/components/analytics/asset-type-distribution-chart";
import { WorkflowAnalyticsChart } from "@/components/analytics/workflow-analytics-chart";
import { Layout } from "@/components/layout/layout"; // Import Layout

export default function Analytics() {
  const { data: stats = {} } = useQuery({
    queryKey: [API_ANALYTICS_STATS], // Changed queryKey
    queryFn: api.getStats,
    staleTime: 0, // Added
  });

  const { data: trends = [] } = useQuery({
    queryKey: [API_ANALYTICS_TRENDS], // Changed queryKey
    queryFn: api.getTrends,
    staleTime: 0, // Added
  });

  const { data: reviewPerformance = {} } = useQuery({
    queryKey: [API_ANALYTICS_REVIEW_PERFORMANCE],
    queryFn: api.getReviewPerformance,
    staleTime: 0, // Added
  });

  const { data: typeDistribution = {} } = useQuery({
    queryKey: [API_ANALYTICS_TYPE_DISTRIBUTION],
    queryFn: api.getTypeDistribution,
    staleTime: 0, // Added
  });

  const { data: teamPerformance = [] } = useQuery({
    queryKey: [API_ANALYTICS_TEAM_PERFORMANCE],
    queryFn: api.getTeamPerformance,
    staleTime: 0, // Added
  });

  const { data: versioningStats = {} } = useQuery({
    queryKey: [API_ANALYTICS_VERSIONING],
    queryFn: api.getVersioningStats,
    staleTime: 0, // Added
  });

  const { data: commentStats = {} } = useQuery({
    queryKey: [API_ANALYTICS_COMMENTS],
    queryFn: api.getCommentStats,
    staleTime: 0, // Added
  });

  const { data: workflowAnalytics = {} } = useQuery({
    queryKey: [API_ANALYTICS_WORKFLOW],
    queryFn: api.getWorkflowAnalytics,
    staleTime: 0, // Added
  });

  return (
    <Layout maxWidth="full">
      <PageHeader
        title="Analytics"
        description="Track your team's performance and asset engagement"
      />
      <AnalyticsStatsCards
        stats={stats}
        trends={trends}
        reviewPerformance={reviewPerformance}
        commentStats={commentStats}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <UploadTrendsChart trends={trends} />
        <StatusDistributionChart stats={stats} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <AssetTypeDistributionChart distribution={typeDistribution} />
        <WorkflowAnalyticsChart data={workflowAnalytics} />
      </div>

      <TeamPerformanceTable teamPerformance={teamPerformance} />
    </Layout>
  );
}
