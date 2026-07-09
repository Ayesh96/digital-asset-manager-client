import { Layout } from "@/components/layout/layout";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Share2, Zap, Layout as LayoutIcon } from "lucide-react";

const IntegrationsPage = () => {
  return (
    <Layout maxWidth="full">
      <PageHeader
        title="App Integrations"
        description="Connect your favorite design and productivity tools to streamline your creative workflow."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <Card className="group bg-card rounded-[2.5rem] border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden relative border flex flex-col">
          {/* DESIGNER FILLER */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden h-full w-full">
            <div className="absolute -left-20 -top-20 w-80 h-80 bg-blue-500/10 rounded-full blur-[80px] opacity-40 group-hover:opacity-70 transition-opacity duration-1000" />
            <div className="absolute top-0 right-0 h-full w-full opacity-[0.04] [mask-image:linear-gradient(to_bottom,white,transparent)]">
              <svg width="100%" height="100%"><defs><pattern id="int-grid-1" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="currentColor" /></pattern></defs><rect width="100%" height="100%" fill="url(#int-grid-1)" /></svg>
            </div>
            <div className="absolute right-8 top-8 flex items-center gap-12 text-blue-500 opacity-[0.10] pointer-events-none">
              <Share2 className="w-32 h-32 rotate-12 group-hover:scale-110 group-hover:-rotate-6 transition-all duration-700" />
            </div>
          </div>

          <div className="relative z-10 flex flex-col h-full p-2 sm:p-4">
            <CardHeader>
              <div className="h-12 w-12 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-4">
                <Zap className="h-6 w-6 text-blue-500" />
              </div>
              <CardTitle className="text-xl font-bold">Canva Integration</CardTitle>
              <CardDescription className="text-muted-foreground">Seamlessly import designs and export final assets directly to Canva.</CardDescription>
            </CardHeader>
            <CardContent className="mt-auto">
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between text-sm py-2 px-3 bg-muted/40 rounded-xl border border-slate-200 dark:border-slate-800/50">
                  <span className="text-muted-foreground font-medium">Status</span>
                  <span className="font-bold text-rose-500 uppercase text-[10px] tracking-wider">Disconnected</span>
                </div>
                <Button className="w-full h-11 rounded-xl bg-primary hover:scale-[1.02] active:scale-[0.98] transition-all font-bold shadow-lg shadow-primary/20">
                  Connect Canva
                </Button>
              </div>
            </CardContent>
          </div>
        </Card>

        {/* Placeholder for future integrations */}
        <Card className="group bg-card/40 rounded-[2.5rem] border-dashed border-slate-200 dark:border-slate-800/50 overflow-hidden relative flex flex-col opacity-60">
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
            <div className="h-12 w-12 bg-muted rounded-2xl flex items-center justify-center mb-4">
              <LayoutIcon className="h-6 w-6 text-muted-foreground/40" />
            </div>
            <p className="text-sm font-bold text-muted-foreground/60 uppercase tracking-widest">More Coming Soon</p>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default IntegrationsPage;