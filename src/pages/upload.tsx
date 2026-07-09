import { useLocation, Link } from "wouter";
import { Layout } from "@/components/layout/layout";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, AlertCircle, Sparkles, Target, Zap } from "lucide-react";
import { UploadForm } from "@/components/upload/upload-form";
import { useSubscription } from "@/hooks/use-subscription";
import { motion } from "framer-motion";

export default function UploadPage() {
  const [, setLocation] = useLocation();
  const { isOverLimit } = useSubscription();

  const isAssetsOver = isOverLimit('assetsCount');
  const isStorageOver = isOverLimit('storageUsedBytes');
  const isOver = isAssetsOver || isStorageOver;

  return (
    <Layout maxWidth="full">
      <PageHeader
        title="Upload Asset"
        description="Add high-quality files or external links to your workspace."
      />

      <div className="pb-20">
        {isOver ? (
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border rounded-lg p-12 text-center shadow-xl relative overflow-hidden"
            >
              {/* ... (Limit Reached UI) ... */}
              <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                <Zap className="w-48 h-48" />
              </div>

              <div className="max-w-md mx-auto space-y-8 relative z-10">
                <div className="w-20 h-20 bg-warning/10 rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle className="h-10 w-10 text-warning" />
                </div>

                <div className="space-y-2">
                  <h2 className="text-3xl font-bold text-foreground tracking-tight">Limit Reached</h2>
                  <p className="text-muted-foreground font-medium leading-relaxed">
                    {isAssetsOver && isStorageOver
                      ? "You've reached both your asset and storage limits for this plan."
                      : isAssetsOver
                        ? "You've reached the maximum number of assets allowed for your plan."
                        : "You've reached your workspace storage limit."}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-muted p-4 rounded-lg text-left">
                    <div className="flex items-center gap-2 mb-1">
                      <Target className="w-3 h-3 text-primary" />
                      <span className="text-sm font-bold text-muted-foreground ">Assets</span>
                    </div>
                    <p className="text-sm font-semibold text-foreground">{isAssetsOver ? "Limit Hit" : "Available"}</p>
                  </div>
                  <div className="bg-muted p-4 rounded-lg text-left">
                    <div className="flex items-center gap-2 mb-1">
                      <Zap className="w-3 h-3 text-primary" />
                      <span className="text-sm font-bold text-muted-foreground ">Storage</span>
                    </div>
                    <p className="text-sm font-semibold text-foreground">{isStorageOver ? "Limit Hit" : "Available"}</p>
                  </div>
                </div>

                <div className="pt-4 flex flex-col sm:flex-row gap-3">
                  <Link href="/billing" className="flex-1">
                    <Button className="w-full h-12 rounded-lg bg-primary font-bold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]">
                      Upgrade Plan
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    onClick={() => setLocation("/")}
                    className="flex-1 h-12 rounded-lg font-semibold"
                  >
                    Return to Dashboard
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              <UploadForm />
            </motion.div>
        )}
      </div>
    </Layout>
  );
}
