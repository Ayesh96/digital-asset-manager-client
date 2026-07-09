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

type AssetTypeDistributionChartProps = {
  distribution: { type: string; count: number }[];
};

const COLORS = ["#10B981", "#F59E0B", "#3B82F6", "#F43F5E", "#8B5CF6", "#EC4899"];

export function AssetTypeDistributionChart({
  distribution,
}: AssetTypeDistributionChartProps) {
  const data = distribution || [];

  return (
    <Card className="group bg-card rounded-[2.5rem] border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative border flex flex-col h-full">
      {/* DESIGNER FILLER */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
        <div className="absolute -left-20 -top-20 w-80 h-80 bg-purple-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
        <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
          <svg width="100%" height="100%"><defs><pattern id="asset-type-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#asset-type-grid)" /></svg>
        </div>
        <div className="absolute right-8 top-8 flex items-center gap-12 text-purple-500 opacity-[0.10] hidden sm:flex pointer-events-none">
          <PieChart className="w-48 h-48 rotate-12 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700 delay-75" />
        </div>
      </div>
      <div className="relative z-10 flex flex-col h-full p-2 sm:p-4">
      <CardHeader>
        <CardTitle className="flex items-center">
          <PieChart className="mr-2 h-5 w-5" />
          Asset Type Distribution
        </CardTitle>
        <CardDescription>
          Breakdown of assets by file type
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64 flex items-center justify-center">
          {data.length > 0 ? (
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
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="type"
                  isAnimationActive={true}
                  animationDuration={1500}
                >
                  {data.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
              </RechartsPieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-gray-500">No data available</div>
          )}
        </div>
        {data.length > 0 && (
          <div className="flex flex-wrap gap-4 mt-4">
            {data.map((item, index) => (
              <div key={item.type} className="flex items-center">
                <div
                  className="w-3 h-3 rounded-full mr-2"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="text-sm text-muted-foreground font-medium capitalize">{item.type}</span>
                <span className="text-sm font-bold text-foreground ml-1">
                  ({item.count})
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
