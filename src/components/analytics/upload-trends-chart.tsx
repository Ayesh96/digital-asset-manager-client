import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BarChart3 } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type UploadTrendsChartProps = {
  trends: any[];
};

export function UploadTrendsChart({ trends }: UploadTrendsChartProps) {
  return (
    <Card className="group bg-card rounded-[2.5rem] border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative border flex flex-col h-full">
      {/* DESIGNER FILLER */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
        <div className="absolute -left-20 -top-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
        <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
          <svg width="100%" height="100%"><defs><pattern id="trends-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#trends-grid)" /></svg>
        </div>
        <div className="absolute right-8 top-8 flex items-center gap-12 text-blue-500 opacity-[0.10] hidden sm:flex pointer-events-none">
          <BarChart3 className="w-48 h-48 rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700" />
        </div>
      </div>
      <div className="relative z-10 flex flex-col h-full p-2 sm:p-4">
      <CardHeader>
        <CardTitle className="flex items-center">
          <BarChart3 className="mr-2 h-5 w-5" />
          Upload Trends
        </CardTitle>
        <CardDescription>
          Daily upload activity over the last 30 days
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-64 flex items-center justify-center">
          {trends.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends} key={Date.now()}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.2} />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(value) =>
                    new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  }
                    axisLine={false}
                    tickLine={false}
                />
                  <YAxis
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                <Tooltip
                  labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  formatter={(value) => [value, "Uploads"]}
                    contentStyle={{
                      borderRadius: '16px',
                      border: '1px solid rgba(255,255,255,0.1)',
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      backdropFilter: 'blur(12px)',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
                    }}
                    itemStyle={{ fontWeight: 'bold' }}
                />
                  <Area
                  type="monotone"
                  dataKey="count"
                  stroke="#3B82F6"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorCount)"
                    dot={{ fill: "#ffffff", stroke: "#3B82F6", strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6, fill: "#3B82F6", stroke: "#ffffff", strokeWidth: 2 }}
                  isAnimationActive={true}
                  animationDuration={1500}
                />
                </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-gray-500">No data available</div>
          )}
        </div>
      </CardContent>
      </div>
    </Card>
  );
}
