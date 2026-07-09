import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getFileUrl } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users } from "lucide-react";

type TeamPerformanceTableProps = {
  teamPerformance: {
    topUploaders: any[];
    topReviewers: any[];
  };
};




export function TeamPerformanceTable({
  teamPerformance,
}: TeamPerformanceTableProps) {
  const uploaders = teamPerformance?.topUploaders || [];
  const reviewers = teamPerformance?.topReviewers || [];
  return (
    <div className="space-y-8">
      <Card className="group bg-card rounded-[2.5rem] border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden relative border flex flex-col h-full">
        {/* DESIGNER FILLER */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
          <div className="absolute -left-20 -top-20 w-80 h-80 bg-blue-500/5 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
          <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
            <svg width="100%" height="100%"><defs><pattern id="team-perf-grid" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#team-perf-grid)" /></svg>
          </div>
          <div className="absolute right-8 top-8 flex items-center gap-12 text-blue-500 opacity-[0.10] hidden sm:flex pointer-events-none">
            <Users className="w-48 h-48 rotate-12 group-hover:-translate-y-4 group-hover:-rotate-6 transition-all duration-1000" />
          </div>
        </div>
        <div className="relative z-10 flex flex-col h-full p-2 sm:p-4">
        <CardHeader>
            <CardTitle className="text-xl font-bold text-foreground">Top Uploaders</CardTitle>
            <CardDescription className="text-muted-foreground">
            Team members with the most asset uploads
          </CardDescription>
        </CardHeader>
        <CardContent>
          {uploaders.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800">
                      <th className="text-left py-4 px-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      Team Member
                    </th>
                      <th className="text-right py-4 px-4 text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      Assets Uploaded
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {uploaders.map((item) => (
                    <tr key={item.userId} className="border-b border-slate-100 dark:border-slate-800 transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                      <td className="py-4 px-4">
                        <div className="flex items-center">
                          <Avatar className="h-8 w-8">
                            <AvatarImage
                              src={getFileUrl(item.user.avatar)}
                              alt={item.user.name}
                            />
                            <AvatarFallback>
                              {item.user.name
                                .split(" ")
                                .filter(Boolean) // Remove empty strings from split
                                .map((n: string, index: number, arr: string[]) => {
                                  if (index === 0 || index === arr.length - 1) {
                                    return n[0];
                                  }
                                  return "";
                                })
                                .join("")}
                            </AvatarFallback>
                          </Avatar>
                          <div className="ml-3">
                            <div className="text-sm font-bold text-foreground capitalize">
                              {item.user.name}
                            </div>
                            <div className="text-[11px] font-medium text-muted-foreground/80 capitalize">
                              {item.user.role}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-right text-sm font-black text-foreground">
                        {item.count}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-gray-500 text-center py-4">No data available</div>
          )}
        </CardContent>
        </div>
      </Card>
    </div>
  );
}
