import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PieChart } from "lucide-react";
import {
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type StatusDistributionChartProps = {
  stats: any;
};

const COLORS = ["#10B981", "#F59E0B", "#3B82F6", "#F43F5E", "#8B5CF6"];

export function StatusDistributionChart({
  stats,
}: StatusDistributionChartProps) {
  const statusData = stats
    ? [
      { name: "Approved", value: stats.approvedAssets, color: "#10B981" },
      { name: "Pending", value: stats.pendingReviewAssets, color: "#F59E0B" },
      {
        name: "Draft",
        value: stats.draftAssets,
        color: "#3B82F6",
      },
      { name: "Rejected", value: stats.rejectedAssets, color: "#F43F5E" },
      { name: "Completed", value: stats.completedAssets, color: "#8B5CF6" },
    ]
    : [];

  return (
    <Card className="group bg-card rounded-[2.5rem] border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative border flex flex-col h-full">
      {/* DESIGNER FILLER */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-orange-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
        <div className="absolute top-0 left-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
          <svg width="100%" height="100%"><defs><pattern id="status-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#status-grid)" /></svg>
        </div>
        <div className="absolute right-8 top-8 flex items-center gap-12 text-orange-500 opacity-[0.10] hidden sm:flex pointer-events-none">
          <PieChart className="w-48 h-48 -rotate-12 group-hover:-translate-y-4 group-hover:rotate-0 transition-all duration-1000" />
        </div>
      </div>
      <div className="relative z-10 flex flex-col h-full p-2 sm:p-4">
      <CardHeader>
        <CardTitle className="flex items-center">
          <PieChart className="mr-2 h-5 w-5" />
          Asset Status Distribution
        </CardTitle>
        <CardDescription>
          Breakdown of assets by approval status
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64 flex items-center justify-center">
          {statusData.some(item => item.value > 0) ? (
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart key={Date.now()}>
                  <Tooltip
                    formatter={(value, name) => [value, name]}
                    contentStyle={{
                      borderRadius: '16px',
                      border: '1px solid rgba(255,255,255,0.1)',
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      backdropFilter: 'blur(12px)',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                    }}
                    itemStyle={{ fontWeight: 'bold' }}
                  />
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  isAnimationActive={true}
                  animationDuration={1500}
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </RechartsPieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-gray-500">No data available</div>
          )}
        </div>
        {statusData.some(item => item.value > 0) && (
          <div className="flex flex-wrap gap-4 mt-4">
            {statusData.map((item) => (
              <div key={item.name} className="flex items-center">
                <div
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-muted-foreground font-medium">{item.name}</span>
                <span className="text-sm font-bold text-foreground ml-1">
                  ({item.value})
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
      </div>
    </Card>
  );
}
